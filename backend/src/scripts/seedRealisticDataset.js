/**
 * seedRealisticDataset.js
 *
 * Populates a clean, fully realistic pharmaceutical operations dataset
 * across Central Warehouse ("warehouse") and Branch Pharmacy ("pharmacy").
 *
 * Features:
 *  - 7 canonical medicines with authentic INR pricing & clinical classifications
 *  - Standardized user accounts (admin, whstaff, pharmadmin, phstaff)
 *  - Real-world Indian suppliers (Cipla, Sun Pharma, Dr. Reddy's, Sanofi, USV)
 *  - Real-world storage locations (Ambient racks + Cold Unit 1 for cold-chain)
 *  - Realistic bulk inventory batches in Warehouse
 *  - Procurement cycle: Realistic POs and Goods Receipts
 *  - Pharmacy replenishment: Fulfilled transfers + 1 active pending replenishment request + 1 dispatched in-transit transfer ready for receipt testing
 *  - Branch Pharmacy shelf stock, batch records, and realistic Indian patient profiles
 *  - Authentic POS sales with payments (UPI, CARD, CASH) and ledger entries
 *  - Operational alerts for pharmacy compliance
 */

const { getWarehouseConnection } = require('../config/warehouseDatabase');
const { getPharmacyConnection } = require('../config/pharmacyDatabase');
const { disconnectAllDatabases } = require('../config/database');
const { getWarehouseModels } = require('../models/warehouse');
const { getPharmacyModels } = require('../models/pharmacy');
const {
  ROLES,
  PURCHASE_ORDER_STATUS,
  GOODS_RECEIPT_STATUS,
  SUPPLY_REQUEST_STATUS,
  STOCK_TRANSFER_STATUS,
  STOCK_RECEIPT_STATUS,
  STOCK_STATUS,
  PAYMENT_METHODS,
  ALERT_TYPES
} = require('../utils/constants');
const { toDecimal128 } = require('../models/commonSchema');

async function seedRealisticDataset() {
  console.log('================================================================');
  console.log(' SEEDING REALISTIC PHARMACEUTICAL DATASET (WAREHOUSE & PHARMACY)');
  console.log('================================================================');

  try {
    const warehouseConn = await getWarehouseConnection();
    const wh = getWarehouseModels(warehouseConn);

    const pharmacyConn = await getPharmacyConnection();
    const ph = getPharmacyModels(pharmacyConn);

    // =========================================================================
    // 1. WAREHOUSE MASTER DATA
    // =========================================================================
    console.log('\n[Phase 1] Configuring Central Warehouse Master Data...');

    // 1.1 Warehouse Roles
    const whRoles = [
      { role_id: 'ROLE-WH-ADMIN', role_name: ROLES.WAREHOUSE_ADMIN, description: 'Full Central Warehouse Administrator' },
      { role_id: 'ROLE-WH-INV', role_name: ROLES.INVENTORY_MANAGER, description: 'Warehouse Staff & Stock Controller' },
      { role_id: 'ROLE-WH-PROC', role_name: ROLES.PROCUREMENT_OFFICER, description: 'Procurement & Purchasing Officer' },
      { role_id: 'ROLE-WH-DISP', role_name: ROLES.DISPATCH_OPERATOR, description: 'Dispatch Desk & Logistics Operator' }
    ];
    for (const r of whRoles) {
      await wh.Role.findOneAndUpdate({ role_id: r.role_id }, r, { upsert: true, new: true });
    }
    const whAdminRole = await wh.Role.findOne({ role_name: ROLES.WAREHOUSE_ADMIN });
    const whStaffRole = await wh.Role.findOne({ role_name: ROLES.INVENTORY_MANAGER });

    // 1.2 Warehouse Users
    const existingAdmin = await wh.User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      await wh.User.create({
        user_id: 'WH-USR-ADMIN',
        name: 'Warehouse Administrator',
        username: 'admin',
        password: 'Password@123',
        email: 'admin@centralwh.pharmasync.com',
        role: whAdminRole._id
      });
      console.log('  -> Created warehouse user: admin');
    }
    const existingWhStaff = await wh.User.findOne({ username: 'whstaff' });
    if (!existingWhStaff) {
      await wh.User.create({
        user_id: 'WH-USR-STAFF',
        name: 'Warehouse Operations Staff',
        username: 'whstaff',
        password: 'Password@123',
        email: 'whstaff@centralwh.pharmasync.com',
        role: whStaffRole._id
      });
      console.log('  -> Created warehouse user: whstaff');
    }

    // 1.3 Warehouse Suppliers
    const suppliersData = [
      {
        supplier_id: 'SUP-CIPLA-01',
        name: 'Cipla Pharmaceuticals Ltd.',
        address: 'Cipla House, Peninsula Business Park, Ganpatrao Kadam Marg, Lower Parel, Mumbai, Maharashtra 400013',
        contact: '+91-22-24826000 / corporate.sales@cipla.com'
      },
      {
        supplier_id: 'SUP-SUN-02',
        name: 'Sun Pharma Laboratories Ltd.',
        address: 'Sun House, Plot No. 201 B/1, Western Express Highway, Goregaon (E), Mumbai, Maharashtra 400063',
        contact: '+91-22-43244324 / b2b@sunpharma.com'
      },
      {
        supplier_id: 'SUP-DRREDDY-03',
        name: "Dr. Reddy's Laboratories Ltd.",
        address: '8-2-337, Road No. 3, Banjara Hills, Hyderabad, Telangana 500034',
        contact: '+91-40-49002900 / supplies@drreddys.com'
      },
      {
        supplier_id: 'SUP-SANOFI-04',
        name: 'Sanofi Healthcare India Pvt. Ltd.',
        address: 'Sanofi House, CTS No. 117-B, L&T Business Park, Saki Vihar Road, Powai, Mumbai, Maharashtra 400072',
        contact: '+91-22-28032000 / institutional@sanofi.com'
      },
      {
        supplier_id: 'SUP-USV-05',
        name: 'USV Private Limited',
        address: 'B.S.D. Marg, Station Road, Govandi East, Mumbai, Maharashtra 400088',
        contact: '+91-22-25564051 / commercial@usv.in'
      }
    ];
    for (const s of suppliersData) {
      await wh.Supplier.findOneAndUpdate({ supplier_id: s.supplier_id }, s, { upsert: true });
    }
    console.log('  -> Master Suppliers configured (5 suppliers)');

    // 1.4 Storage Locations
    const locationsData = [
      {
        location_id: 'LOC-ZA-R01-B01',
        zone: 'Zone A',
        rack_bin: 'Rack 1 / Bin 01',
        cold_storage: false,
        description: 'Ambient general tablet & oral solid dosage storage (15°C–25°C)'
      },
      {
        location_id: 'LOC-ZA-R01-B02',
        zone: 'Zone A',
        rack_bin: 'Rack 1 / Bin 02',
        cold_storage: false,
        description: 'Ambient capsule & blister storage (15°C–25°C)'
      },
      {
        location_id: 'LOC-ZB-COLD-01',
        zone: 'Zone B',
        rack_bin: 'Cold Unit 1',
        cold_storage: true,
        description: 'Validated 2°C to 8°C cold-chain biological and insulin unit'
      }
    ];
    for (const l of locationsData) {
      await wh.StorageLocation.findOneAndUpdate({ location_id: l.location_id }, l, { upsert: true });
    }
    console.log('  -> Storage Locations configured (Zone A racks + Zone B Cold Unit)');

    // 1.5 Master Medicines (7 canonical products with authentic clinical data)
    const masterMedicines = [
      {
        medicine_id: 'MED-PCM-500',
        name: 'Paracetamol',
        manufacturer: 'Cipla Ltd.',
        category: 'Analgesic & Antipyretic',
        dosage: '500mg',
        formulation: 'Tablet',
        unit_price: 32.50
      },
      {
        medicine_id: 'MED-AMX-500',
        name: 'Amoxicillin',
        manufacturer: 'Sun Pharma',
        category: 'Antibiotic (Penicillin)',
        dosage: '500mg',
        formulation: 'Capsule',
        unit_price: 95.00
      },
      {
        medicine_id: 'MED-AZI-250',
        name: 'Azithromycin',
        manufacturer: "Dr. Reddy's",
        category: 'Antibiotic (Macrolide)',
        dosage: '250mg',
        formulation: 'Tablet',
        unit_price: 118.00
      },
      {
        medicine_id: 'MED-CET-010',
        name: 'Cetirizine',
        manufacturer: 'Cipla Ltd.',
        category: 'Antihistamine',
        dosage: '10mg',
        formulation: 'Tablet',
        unit_price: 38.00
      },
      {
        medicine_id: 'MED-INS-100',
        name: 'Insulin Glargine',
        manufacturer: 'Sanofi',
        category: 'Antidiabetic (Long-Acting Insulin)',
        dosage: '100 IU/ml',
        formulation: 'Injection',
        unit_price: 680.00
      },
      {
        medicine_id: 'MED-PNT-40',
        name: 'Pantoprazole 40mg',
        manufacturer: 'Sun Pharma',
        category: 'Gastrointestinal (PPI)',
        dosage: '40mg',
        formulation: 'Tablet',
        unit_price: 115.00
      },
      {
        medicine_id: 'MED-MET-500',
        name: 'Metformin 500mg',
        manufacturer: 'USV',
        category: 'Antidiabetic (Biguanide)',
        dosage: '500mg',
        formulation: 'Tablet',
        unit_price: 42.50
      }
    ];

    for (const m of masterMedicines) {
      await wh.Medicine.findOneAndUpdate(
        { medicine_id: m.medicine_id },
        { ...m },
        { upsert: true, new: true }
      );
    }
    console.log('  -> Master Medicine Catalog updated (7 canonical medicines with real INR pricing)');

    // 1.6 Registered Pharmacies
    const pharmaciesData = [
      {
        pharmacy_id: 'PHARM-IND-01',
        name: 'Apollo Care Pharmacy - Indiranagar',
        address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
        contact: '+91-80-25251122 / indiranagar@apollocare.in',
        connection_details: { db_name: 'pharmacy' }
      },
      {
        pharmacy_id: 'PHARM-KOR-02',
        name: 'MedPlus Health Care - Koramangala',
        address: '80 Feet Road, 4th Block, Koramangala, Bengaluru, Karnataka 560034',
        contact: '+91-80-25253344 / koramangala@medplus.in',
        connection_details: { db_name: 'pharmacy' }
      }
    ];
    for (const p of pharmaciesData) {
      await wh.Pharmacy.findOneAndUpdate({ pharmacy_id: p.pharmacy_id }, p, { upsert: true });
    }
    const apolloPharm = await wh.Pharmacy.findOne({ pharmacy_id: 'PHARM-IND-01' });

    // =========================================================================
    // 2. WAREHOUSE INVENTORY BATCHES & STOCK
    // =========================================================================
    console.log('\n[Phase 2] Seeding Warehouse Batches & Bulk Stock Levels...');

    const locAmbient1 = await wh.StorageLocation.findOne({ location_id: 'LOC-ZA-R01-B01' });
    const locAmbient2 = await wh.StorageLocation.findOne({ location_id: 'LOC-ZA-R01-B02' });
    const locCold = await wh.StorageLocation.findOne({ location_id: 'LOC-ZB-COLD-01' });

    const whBatchesToSeed = [
      // Paracetamol
      {
        batch_id: 'BAT-PCM-2026-A1',
        medicine_id: 'MED-PCM-500',
        batch_number: 'CIP-PCM-2601',
        mfg: '2026-01-15',
        exp: '2028-12-31',
        qty: 3500,
        loc: locAmbient1._id
      },
      {
        batch_id: 'BAT-PCM-2026-A2',
        medicine_id: 'MED-PCM-500',
        batch_number: 'CIP-PCM-2602',
        mfg: '2026-03-10',
        exp: '2029-02-28',
        qty: 5000,
        loc: locAmbient1._id
      },
      // Amoxicillin
      {
        batch_id: 'BAT-AMX-2026-B1',
        medicine_id: 'MED-AMX-500',
        batch_number: 'SUN-AMX-2601',
        mfg: '2026-02-01',
        exp: '2028-01-31',
        qty: 2000,
        loc: locAmbient2._id
      },
      {
        batch_id: 'BAT-AMX-2026-B2',
        medicine_id: 'MED-AMX-500',
        batch_number: 'SUN-AMX-2602',
        mfg: '2026-04-20',
        exp: '2028-03-31',
        qty: 2500,
        loc: locAmbient2._id
      },
      // Azithromycin
      {
        batch_id: 'BAT-AZI-2026-C1',
        medicine_id: 'MED-AZI-250',
        batch_number: 'DRR-AZI-2601',
        mfg: '2026-01-20',
        exp: '2027-12-31',
        qty: 1500,
        loc: locAmbient1._id
      },
      {
        batch_id: 'BAT-AZI-2026-C2',
        medicine_id: 'MED-AZI-250',
        batch_number: 'DRR-AZI-2602',
        mfg: '2026-05-05',
        exp: '2028-04-30',
        qty: 2000,
        loc: locAmbient1._id
      },
      // Cetirizine
      {
        batch_id: 'BAT-CET-2026-D1',
        medicine_id: 'MED-CET-010',
        batch_number: 'CIP-CET-2601',
        mfg: '2026-02-12',
        exp: '2029-01-31',
        qty: 3000,
        loc: locAmbient1._id
      },
      {
        batch_id: 'BAT-CET-2026-D2',
        medicine_id: 'MED-CET-010',
        batch_number: 'CIP-CET-2602',
        mfg: '2026-06-01',
        exp: '2029-05-31',
        qty: 4000,
        loc: locAmbient1._id
      },
      // Insulin Glargine (Cold Chain)
      {
        batch_id: 'BAT-INS-2026-E1',
        medicine_id: 'MED-INS-100',
        batch_number: 'SAN-INS-2601',
        mfg: '2026-01-05',
        exp: '2027-06-30',
        qty: 450,
        loc: locCold._id
      },
      {
        batch_id: 'BAT-INS-2026-E2',
        medicine_id: 'MED-INS-100',
        batch_number: 'SAN-INS-2602',
        mfg: '2026-04-15',
        exp: '2027-09-30',
        qty: 600,
        loc: locCold._id
      },
      // Pantoprazole
      {
        batch_id: 'BAT-PNT-2026-F1',
        medicine_id: 'MED-PNT-40',
        batch_number: 'SUN-PNT-2601',
        mfg: '2026-03-01',
        exp: '2029-02-28',
        qty: 2800,
        loc: locAmbient1._id
      },
      {
        batch_id: 'BAT-PNT-2026-F2',
        medicine_id: 'MED-PNT-40',
        batch_number: 'SUN-PNT-2602',
        mfg: '2026-06-10',
        exp: '2029-05-31',
        qty: 3200,
        loc: locAmbient1._id
      },
      // Metformin
      {
        batch_id: 'BAT-MET-2026-G1',
        medicine_id: 'MED-MET-500',
        batch_number: 'USV-MET-2601',
        mfg: '2026-02-20',
        exp: '2029-01-31',
        qty: 4500,
        loc: locAmbient1._id
      },
      {
        batch_id: 'BAT-MET-2026-G2',
        medicine_id: 'MED-MET-500',
        batch_number: 'USV-MET-2602',
        mfg: '2026-07-01',
        exp: '2029-06-30',
        qty: 5500,
        loc: locAmbient1._id
      }
    ];

    const whBatchDocMap = {};
    for (const b of whBatchesToSeed) {
      const medDoc = await wh.Medicine.findOne({ medicine_id: b.medicine_id });
      let batchDoc = await wh.Batch.findOne({ batch_id: b.batch_id });
      if (!batchDoc) {
        batchDoc = await wh.Batch.create({
          batch_id: b.batch_id,
          medicine: medDoc._id,
          batch_number: b.batch_number,
          manufacturing_date: new Date(b.mfg),
          expiry_date: new Date(b.exp),
          isActive: true
        });
      } else {
        batchDoc.medicine = medDoc._id;
        batchDoc.batch_number = b.batch_number;
        batchDoc.manufacturing_date = new Date(b.mfg);
        batchDoc.expiry_date = new Date(b.exp);
        await batchDoc.save();
      }
      whBatchDocMap[b.batch_id] = batchDoc;

      // Warehouse stock record
      const stockId = 'STK-' + b.batch_id;
      await wh.WarehouseStock.findOneAndUpdate(
        { batch: batchDoc._id },
        {
          stock_id: stockId,
          batch: batchDoc._id,
          storage_location: b.loc,
          quantity_on_hand: b.qty,
          quantity_reserved: 0,
          reorder_level: 200,
          stock_status: STOCK_STATUS.AVAILABLE
        },
        { upsert: true, new: true }
      );
    }
    console.log(`  -> Configured ${whBatchesToSeed.length} batches and physical stock records in Central Warehouse`);

    // =========================================================================
    // 3. PROCUREMENT & GOODS RECEIPTS (POs & GRs)
    // =========================================================================
    console.log('\n[Phase 3] Seeding Realistic Purchase Orders & Goods Receipts...');

    const ciplaSup = await wh.Supplier.findOne({ supplier_id: 'SUP-CIPLA-01' });
    const sunSup = await wh.Supplier.findOne({ supplier_id: 'SUP-SUN-02' });
    const sanofiSup = await wh.Supplier.findOne({ supplier_id: 'SUP-SANOFI-04' });
    const pcmMed = await wh.Medicine.findOne({ medicine_id: 'MED-PCM-500' });
    const cetMed = await wh.Medicine.findOne({ medicine_id: 'MED-CET-010' });
    const amxMed = await wh.Medicine.findOne({ medicine_id: 'MED-AMX-500' });
    const pntMed = await wh.Medicine.findOne({ medicine_id: 'MED-PNT-40' });
    const insMed = await wh.Medicine.findOne({ medicine_id: 'MED-INS-100' });

    // PO 1: Cipla
    let po1 = await wh.PurchaseOrder.findOne({ po_id: 'PO-2026-CIP-001' });
    if (!po1) {
      po1 = await wh.PurchaseOrder.create({
        po_id: 'PO-2026-CIP-001',
        supplier: ciplaSup._id,
        order_date: new Date('2026-01-10'),
        status: PURCHASE_ORDER_STATUS.RECEIVED,
        notes: 'Annual supply contract for Paracetamol 500mg and Cetirizine 10mg'
      });
      const poItem1 = await wh.PurchaseOrderItem.create({
        po_item_id: 'POI-2026-CIP-01',
        purchase_order: po1._id,
        medicine: pcmMed._id,
        quantity_ordered: 5000,
        unit_cost: toDecimal128(22.00)
      });
      const poItem2 = await wh.PurchaseOrderItem.create({
        po_item_id: 'POI-2026-CIP-02',
        purchase_order: po1._id,
        medicine: cetMed._id,
        quantity_ordered: 4000,
        unit_cost: toDecimal128(25.00)
      });

      const gr1 = await wh.GoodsReceipt.create({
        receipt_id: 'GR-2026-CIP-001',
        purchase_order: po1._id,
        received_date: new Date('2026-01-15'),
        status: GOODS_RECEIPT_STATUS.ACCEPTED,
        notes: 'Consignment verified. Seals intact. CoA approved by QC department.'
      });
      await wh.GoodsReceiptItem.create({
        gr_item_id: 'GRI-2026-CIP-01',
        goods_receipt: gr1._id,
        po_item: poItem1._id,
        quantity_received: 5000
      });
      await wh.GoodsReceiptItem.create({
        gr_item_id: 'GRI-2026-CIP-02',
        goods_receipt: gr1._id,
        po_item: poItem2._id,
        quantity_received: 4000
      });
    }

    // PO 2: Sun Pharma
    let po2 = await wh.PurchaseOrder.findOne({ po_id: 'PO-2026-SUN-002' });
    if (!po2) {
      po2 = await wh.PurchaseOrder.create({
        po_id: 'PO-2026-SUN-002',
        supplier: sunSup._id,
        order_date: new Date('2026-02-05'),
        status: PURCHASE_ORDER_STATUS.RECEIVED,
        notes: 'Bulk order for Amoxicillin 500mg capsules and Pantoprazole 40mg tablets'
      });
      const poItem3 = await wh.PurchaseOrderItem.create({
        po_item_id: 'POI-2026-SUN-01',
        purchase_order: po2._id,
        medicine: amxMed._id,
        quantity_ordered: 2500,
        unit_cost: toDecimal128(65.00)
      });
      const poItem4 = await wh.PurchaseOrderItem.create({
        po_item_id: 'POI-2026-SUN-02',
        purchase_order: po2._id,
        medicine: pntMed._id,
        quantity_ordered: 3200,
        unit_cost: toDecimal128(78.00)
      });

      const gr2 = await wh.GoodsReceipt.create({
        receipt_id: 'GR-2026-SUN-002',
        purchase_order: po2._id,
        received_date: new Date('2026-02-10'),
        status: GOODS_RECEIPT_STATUS.ACCEPTED,
        notes: 'Carton count verified. Blister foils verified for integrity.'
      });
      await wh.GoodsReceiptItem.create({
        gr_item_id: 'GRI-2026-SUN-01',
        goods_receipt: gr2._id,
        po_item: poItem3._id,
        quantity_received: 2500
      });
      await wh.GoodsReceiptItem.create({
        gr_item_id: 'GRI-2026-SUN-02',
        goods_receipt: gr2._id,
        po_item: poItem4._id,
        quantity_received: 3200
      });
    }

    // PO 3: Sanofi (Cold Chain)
    let po3 = await wh.PurchaseOrder.findOne({ po_id: 'PO-2026-SAN-003' });
    if (!po3) {
      po3 = await wh.PurchaseOrder.create({
        po_id: 'PO-2026-SAN-003',
        supplier: sanofiSup._id,
        order_date: new Date('2026-03-01'),
        status: PURCHASE_ORDER_STATUS.RECEIVED,
        notes: 'Cold-chain shipment: Insulin Glargine 100 IU/ml. Reefer truck log verified.'
      });
      const poItem5 = await wh.PurchaseOrderItem.create({
        po_item_id: 'POI-2026-SAN-01',
        purchase_order: po3._id,
        medicine: insMed._id,
        quantity_ordered: 600,
        unit_cost: toDecimal128(480.00)
      });

      const gr3 = await wh.GoodsReceipt.create({
        receipt_id: 'GR-2026-SAN-003',
        purchase_order: po3._id,
        received_date: new Date('2026-03-05'),
        status: GOODS_RECEIPT_STATUS.ACCEPTED,
        notes: 'Temperature logger readout: 3.8°C throughout transit. Inspected & transferred directly to Cold Unit 1.'
      });
      await wh.GoodsReceiptItem.create({
        gr_item_id: 'GRI-2026-SAN-01',
        goods_receipt: gr3._id,
        po_item: poItem5._id,
        quantity_received: 600
      });
    }
    console.log('  -> Procurement cycle seeded (3 verified POs & Goods Receipts with QC notes)');

    // =========================================================================
    // 4. SUPPLY REQUESTS & STOCK TRANSFERS
    // =========================================================================
    console.log('\n[Phase 4] Seeding Supply Requests & Stock Transfers...');

    // 4.1 Completed Supply Request & Transfer 1 (Paracetamol & Cetirizine)
    let req1 = await wh.SupplyRequest.findOne({ request_id: 'REQ-IND-8801' });
    if (!req1) {
      req1 = await wh.SupplyRequest.create({
        request_id: 'REQ-IND-8801',
        pharmacy: apolloPharm._id,
        request_date: new Date('2026-11-20'),
        status: SUPPLY_REQUEST_STATUS.COMPLETED,
        notes: 'Bi-weekly routine replenishment for high-demand OTC and analgesics'
      });
      const reqItem1 = await wh.RequestItem.create({
        request_item_id: 'RQI-IND-8801-1',
        supply_request: req1._id,
        medicine: pcmMed._id,
        quantity_requested: 100,
        quantity_fulfilled: 100,
        quantity_pending: 0
      });
      const reqItem2 = await wh.RequestItem.create({
        request_item_id: 'RQI-IND-8801-2',
        supply_request: req1._id,
        medicine: cetMed._id,
        quantity_requested: 50,
        quantity_fulfilled: 50,
        quantity_pending: 0
      });

      const trf1 = await wh.StockTransfer.create({
        transfer_id: 'TRF-IND-8801',
        supply_request: req1._id,
        pharmacy: apolloPharm._id,
        transfer_date: new Date('2026-11-21'),
        status: STOCK_TRANSFER_STATUS.DISPATCHED,
        notes: 'Dispatched via Van Route #4 (Indiranagar / Domlur sector)'
      });
      await wh.TransferItem.create({
        transfer_item_id: 'TFI-IND-8801-1',
        stock_transfer: trf1._id,
        request_item: reqItem1._id,
        batch: whBatchDocMap['BAT-PCM-2026-A1']._id,
        quantity_allocated: 100,
        quantity_dispatched: 100
      });
      await wh.TransferItem.create({
        transfer_item_id: 'TFI-IND-8801-2',
        stock_transfer: trf1._id,
        request_item: reqItem2._id,
        batch: whBatchDocMap['BAT-CET-2026-D1']._id,
        quantity_allocated: 50,
        quantity_dispatched: 50
      });
    }

    // 4.2 Completed Supply Request & Transfer 2 (Amoxicillin & Azithromycin)
    let req2 = await wh.SupplyRequest.findOne({ request_id: 'REQ-IND-8802' });
    if (!req2) {
      req2 = await wh.SupplyRequest.create({
        request_id: 'REQ-IND-8802',
        pharmacy: apolloPharm._id,
        request_date: new Date('2026-11-21'),
        status: SUPPLY_REQUEST_STATUS.COMPLETED,
        notes: 'Antibiotics inventory replenishment'
      });
      const reqItem3 = await wh.RequestItem.create({
        request_item_id: 'RQI-IND-8802-1',
        supply_request: req2._id,
        medicine: amxMed._id,
        quantity_requested: 60,
        quantity_fulfilled: 60,
        quantity_pending: 0
      });
      const aziMed = await wh.Medicine.findOne({ medicine_id: 'MED-AZI-250' });
      const reqItem4 = await wh.RequestItem.create({
        request_item_id: 'RQI-IND-8802-2',
        supply_request: req2._id,
        medicine: aziMed._id,
        quantity_requested: 40,
        quantity_fulfilled: 40,
        quantity_pending: 0
      });

      const trf2 = await wh.StockTransfer.create({
        transfer_id: 'TRF-IND-8802',
        supply_request: req2._id,
        pharmacy: apolloPharm._id,
        transfer_date: new Date('2026-11-22'),
        status: STOCK_TRANSFER_STATUS.DISPATCHED,
        notes: 'Dispatched via Van Route #4'
      });
      await wh.TransferItem.create({
        transfer_item_id: 'TFI-IND-8802-1',
        stock_transfer: trf2._id,
        request_item: reqItem3._id,
        batch: whBatchDocMap['BAT-AMX-2026-B1']._id,
        quantity_allocated: 60,
        quantity_dispatched: 60
      });
      await wh.TransferItem.create({
        transfer_item_id: 'TFI-IND-8802-2',
        stock_transfer: trf2._id,
        request_item: reqItem4._id,
        batch: whBatchDocMap['BAT-AZI-2026-C1']._id,
        quantity_allocated: 40,
        quantity_dispatched: 40
      });
    }

    // 4.3 Active Dispatched Transfer 3 (Ready for Inward Stock Receipt testing by phstaff)
    let trfPending = await wh.StockTransfer.findOne({ transfer_id: 'TRF-IND-9901' });
    if (!trfPending) {
      const reqReady = await wh.SupplyRequest.create({
        request_id: 'REQ-IND-9901',
        pharmacy: apolloPharm._id,
        request_date: new Date('2026-11-23'),
        status: SUPPLY_REQUEST_STATUS.DISPATCHED,
        notes: 'Cold chain replenishment: Insulin Glargine vials'
      });
      const reqItemReady = await wh.RequestItem.create({
        request_item_id: 'RQI-IND-9901-1',
        supply_request: reqReady._id,
        medicine: insMed._id,
        quantity_requested: 25,
        quantity_fulfilled: 25,
        quantity_pending: 0
      });
      trfPending = await wh.StockTransfer.create({
        transfer_id: 'TRF-IND-9901',
        supply_request: reqReady._id,
        pharmacy: apolloPharm._id,
        transfer_date: new Date('2026-11-23'),
        status: STOCK_TRANSFER_STATUS.DISPATCHED,
        notes: 'Dispatched in active cold-box with calibrated data logger. Ready for branch intake!'
      });
      await wh.TransferItem.create({
        transfer_item_id: 'TFI-IND-9901-1',
        stock_transfer: trfPending._id,
        request_item: reqItemReady._id,
        batch: whBatchDocMap['BAT-INS-2026-E1']._id,
        quantity_allocated: 25,
        quantity_dispatched: 25
      });
      console.log('  -> Created testable active transfer: TRF-IND-9901 (Insulin Glargine, 25 units)');
    }

    // 4.4 Active PENDING Supply Request (Ready for Transfer Creation testing by whstaff)
    let reqActive = await wh.SupplyRequest.findOne({ request_id: 'REQ-IND-9902' });
    if (!reqActive) {
      const metMed = await wh.Medicine.findOne({ medicine_id: 'MED-MET-500' });
      reqActive = await wh.SupplyRequest.create({
        request_id: 'REQ-IND-9902',
        pharmacy: apolloPharm._id,
        request_date: new Date('2026-11-24'),
        status: SUPPLY_REQUEST_STATUS.PENDING,
        notes: 'Urgent branch restocking requested by Branch Pharmacist'
      });
      await wh.RequestItem.create({
        request_item_id: 'RQI-IND-9902-1',
        supply_request: reqActive._id,
        medicine: pntMed._id,
        quantity_requested: 100,
        quantity_fulfilled: 0,
        quantity_pending: 100
      });
      await wh.RequestItem.create({
        request_item_id: 'RQI-IND-9902-2',
        supply_request: reqActive._id,
        medicine: metMed._id,
        quantity_requested: 150,
        quantity_fulfilled: 0,
        quantity_pending: 150
      });
      console.log('  -> Created testable pending supply request: REQ-IND-9902 (Pantoprazole 100, Metformin 150)');
    }

    // =========================================================================
    // 5. BRANCH PHARMACY MASTER DATA & SHELF INVENTORY
    // =========================================================================
    console.log('\n[Phase 5] Seeding Apollo Care Pharmacy Master & Shelf Inventory...');

    // 5.1 Pharmacy Roles
    const phRoles = [
      { role_id: 'ROLE-PH-ADMIN', role_name: ROLES.PHARMACY_ADMIN, description: 'Dispensary Branch Administrator' },
      { role_id: 'ROLE-PH-PHARMACIST', role_name: ROLES.PHARMACIST, description: 'Registered Pharmacist' },
      { role_id: 'ROLE-PH-CASHIER', role_name: ROLES.CASHIER, description: 'POS Cashier & Billing Clerk' }
    ];
    for (const r of phRoles) {
      await ph.Role.findOneAndUpdate({ role_id: r.role_id }, r, { upsert: true, new: true });
    }
    const phAdminRole = await ph.Role.findOne({ role_name: ROLES.PHARMACY_ADMIN });
    const phStaffRole = await ph.Role.findOne({ role_name: ROLES.PHARMACIST });

    // 5.2 Pharmacy Users
    const existingPhAdmin = await ph.User.findOne({ username: 'pharmadmin' });
    if (!existingPhAdmin) {
      await ph.User.create({
        user_id: 'PH-USR-ADMIN',
        name: 'Pharmacy Branch Administrator',
        username: 'pharmadmin',
        password: 'Password@123',
        email: 'branch.admin@apollocare.in',
        role: phAdminRole._id
      });
      console.log('  -> Created pharmacy user: pharmadmin');
    }
    const existingPhStaff = await ph.User.findOne({ username: 'phstaff' });
    if (!existingPhStaff) {
      await ph.User.create({
        user_id: 'PH-USR-STAFF',
        name: 'Apollo Branch Pharmacist',
        username: 'phstaff',
        password: 'Password@123',
        email: 'pharmacist@apollocare.in',
        role: phStaffRole._id
      });
      console.log('  -> Created pharmacy user: phstaff');
    }
    const phStaffUser = await ph.User.findOne({ username: 'phstaff' });

    // 5.3 Pharmacy Medicines Catalog Sync
    for (const m of masterMedicines) {
      await ph.Medicine.findOneAndUpdate(
        { medicine_id: m.medicine_id },
        { ...m, reorder_level: m.medicine_id === 'MED-INS-100' ? 10 : 25 },
        { upsert: true, new: true }
      );
    }
    console.log('  -> Synchronized 7 medicines to Pharmacy catalog');

    // 5.4 Pharmacy Batches & On-Shelf Stock
    const pharmacyStockConfig = [
      {
        batch_id: 'PH-BAT-PCM-01',
        medicine_id: 'MED-PCM-500',
        batch_number: 'CIP-PCM-2601',
        mfg: '2026-01-15',
        exp: '2028-12-31',
        qty: 150
      },
      {
        batch_id: 'PH-BAT-AMX-01',
        medicine_id: 'MED-AMX-500',
        batch_number: 'SUN-AMX-2601',
        mfg: '2026-02-01',
        exp: '2028-01-31',
        qty: 60
      },
      {
        batch_id: 'PH-BAT-AZI-01',
        medicine_id: 'MED-AZI-250',
        batch_number: 'DRR-AZI-2601',
        mfg: '2026-01-20',
        exp: '2027-12-31',
        qty: 40
      },
      {
        batch_id: 'PH-BAT-CET-01',
        medicine_id: 'MED-CET-010',
        batch_number: 'CIP-CET-2601',
        mfg: '2026-02-12',
        exp: '2029-01-31',
        qty: 100
      },
      {
        batch_id: 'PH-BAT-INS-01',
        medicine_id: 'MED-INS-100',
        batch_number: 'SAN-INS-2601',
        mfg: '2026-01-05',
        exp: '2027-06-30',
        qty: 20
      },
      {
        batch_id: 'PH-BAT-PNT-01',
        medicine_id: 'MED-PNT-40',
        batch_number: 'SUN-PNT-2601',
        mfg: '2026-03-01',
        exp: '2029-02-28',
        qty: 80
      },
      {
        batch_id: 'PH-BAT-MET-01',
        medicine_id: 'MED-MET-500',
        batch_number: 'USV-MET-2601',
        mfg: '2026-02-20',
        exp: '2029-01-31',
        qty: 120
      }
    ];

    const phBatchDocMap = {};
    for (const item of pharmacyStockConfig) {
      const medDoc = await ph.Medicine.findOne({ medicine_id: item.medicine_id });
      let batchDoc = await ph.Batch.findOne({ batch_id: item.batch_id });
      if (!batchDoc) {
        batchDoc = await ph.Batch.create({
          batch_id: item.batch_id,
          medicine: medDoc._id,
          batch_number: item.batch_number,
          manufacturing_date: new Date(item.mfg),
          expiry_date: new Date(item.exp),
          isActive: true
        });
      } else {
        batchDoc.medicine = medDoc._id;
        batchDoc.batch_number = item.batch_number;
        batchDoc.manufacturing_date = new Date(item.mfg);
        batchDoc.expiry_date = new Date(item.exp);
        await batchDoc.save();
      }
      phBatchDocMap[item.medicine_id] = batchDoc;

      await ph.PharmacyStock.findOneAndUpdate(
        { batch: batchDoc._id },
        {
          stock_id: 'PH-STK-' + item.batch_id,
          batch: batchDoc._id,
          quantity_on_hand: item.qty,
          stock_status: STOCK_STATUS.AVAILABLE
        },
        { upsert: true, new: true }
      );
    }
    console.log('  -> Configured ready-to-dispense shelf stock for all 7 medicines');

    // 5.5 Pharmacy Stock Receipts matching received transfers
    const existingRec1 = await ph.StockReceipt.findOne({ receipt_id: 'REC-IND-8801' });
    if (!existingRec1) {
      const rec1 = await ph.StockReceipt.create({
        receipt_id: 'REC-IND-8801',
        transfer_id: 'TRF-IND-8801',
        received_date: new Date('2026-11-21'),
        status: STOCK_RECEIPT_STATUS.ACCEPTED,
        notes: 'Received from Central Warehouse delivery manifest. Quantity and batches verified.'
      });
      await ph.ReceiptItem.create({
        receipt_item_id: 'RCI-IND-8801-1',
        stock_receipt: rec1._id,
        batch: phBatchDocMap['MED-PCM-500']._id,
        quantity_received: 100
      });
      await ph.ReceiptItem.create({
        receipt_item_id: 'RCI-IND-8801-2',
        stock_receipt: rec1._id,
        batch: phBatchDocMap['MED-CET-010']._id,
        quantity_received: 50
      });
    }

    const existingRec2 = await ph.StockReceipt.findOne({ receipt_id: 'REC-IND-8802' });
    if (!existingRec2) {
      const rec2 = await ph.StockReceipt.create({
        receipt_id: 'REC-IND-8802',
        transfer_id: 'TRF-IND-8802',
        received_date: new Date('2026-11-22'),
        status: STOCK_RECEIPT_STATUS.ACCEPTED,
        notes: 'Received from Central Warehouse delivery manifest. Blister seals intact.'
      });
      await ph.ReceiptItem.create({
        receipt_item_id: 'RCI-IND-8802-1',
        stock_receipt: rec2._id,
        batch: phBatchDocMap['MED-AMX-500']._id,
        quantity_received: 60
      });
      await ph.ReceiptItem.create({
        receipt_item_id: 'RCI-IND-8802-2',
        stock_receipt: rec2._id,
        batch: phBatchDocMap['MED-AZI-250']._id,
        quantity_received: 40
      });
    }
    console.log('  -> Linked Stock Receipts configured matching Warehouse manifests');

    // =========================================================================
    // 6. PHARMACY CUSTOMERS & POS TRANSACTIONS
    // =========================================================================
    console.log('\n[Phase 6] Seeding Patient Profiles & Point-of-Sale Transactions...');

    const customersData = [
      {
        customer_id: 'CUST-IND-001',
        name: 'Rajesh Sharma',
        phone: '+91-9820112233',
        email: 'rajesh.sharma@gmail.com',
        address: 'Flat 402, Green Glen Layout, Indiranagar, Bengaluru, Karnataka 560038',
        date_of_birth: new Date('1985-04-12')
      },
      {
        customer_id: 'CUST-IND-002',
        name: 'Priya Nair',
        phone: '+91-9845009988',
        email: 'priya.nair@outlook.com',
        address: '12, 5th Cross, Indiranagar, Bengaluru, Karnataka 560038',
        date_of_birth: new Date('1992-09-24')
      },
      {
        customer_id: 'CUST-IND-003',
        name: 'Suresh Kumar',
        phone: '+91-9731234567',
        email: 'suresh.k@yahoo.in',
        address: '88, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560008',
        date_of_birth: new Date('1968-11-03')
      },
      {
        customer_id: 'CUST-IND-004',
        name: 'Ananya Iyer',
        phone: '+91-9900112244',
        email: 'ananya.iyer@gmail.com',
        address: '34/B, Defense Colony, Indiranagar, Bengaluru, Karnataka 560038',
        date_of_birth: new Date('1998-02-18')
      },
      {
        customer_id: 'CUST-IND-005',
        name: 'Vikram Malhotra',
        phone: '+91-9886543210',
        email: 'vikram.m@corporatemail.com',
        address: 'Villa 18, Palm Meadows, Whitefield Road, Bengaluru 560066',
        date_of_birth: new Date('1976-08-30')
      }
    ];

    const customerDocMap = {};
    for (const c of customersData) {
      const doc = await ph.Customer.findOneAndUpdate({ customer_id: c.customer_id }, c, { upsert: true, new: true });
      customerDocMap[c.customer_id] = doc;
    }
    console.log(`  -> Configured ${customersData.length} patient profiles in Bengaluru`);

    // Realistic POS counter sales
    const salesData = [
      {
        sale_id: 'SALE-2026-1001',
        customer_id: 'CUST-IND-001',
        date: '2026-11-22T10:15:00Z',
        items: [
          { med: 'MED-PCM-500', qty: 2, price: 32.50 },
          { med: 'MED-CET-010', qty: 1, price: 38.00 }
        ],
        total: 103.00,
        method: PAYMENT_METHODS.UPI,
        notes: 'Prescription by Dr. Rao (Fever & Seasonal Allergy)'
      },
      {
        sale_id: 'SALE-2026-1002',
        customer_id: 'CUST-IND-002',
        date: '2026-11-22T14:30:00Z',
        items: [
          { med: 'MED-AMX-500', qty: 1, price: 95.00 },
          { med: 'MED-PNT-40', qty: 1, price: 115.00 }
        ],
        total: 210.00,
        method: PAYMENT_METHODS.CARD,
        notes: 'Prescription by Dr. Mehra (Dental treatment course)'
      },
      {
        sale_id: 'SALE-2026-1003',
        customer_id: 'CUST-IND-003',
        date: '2026-11-23T09:45:00Z',
        items: [
          { med: 'MED-MET-500', qty: 2, price: 42.50 },
          { med: 'MED-INS-100', qty: 1, price: 680.00 }
        ],
        total: 765.00,
        method: PAYMENT_METHODS.UPI,
        notes: 'Monthly diabetic maintenance prescription'
      },
      {
        sale_id: 'SALE-2026-1004',
        customer_id: 'CUST-IND-004',
        date: '2026-11-23T16:20:00Z',
        items: [
          { med: 'MED-AZI-250', qty: 1, price: 118.00 },
          { med: 'MED-PCM-500', qty: 1, price: 32.50 }
        ],
        total: 150.50,
        method: PAYMENT_METHODS.CASH,
        notes: 'Prescription by Dr. Varma (Upper Respiratory Tract Infection)'
      },
      {
        sale_id: 'SALE-2026-1005',
        customer_id: 'CUST-IND-005',
        date: '2026-11-24T11:00:00Z',
        items: [
          { med: 'MED-PNT-40', qty: 2, price: 115.00 },
          { med: 'MED-CET-010', qty: 2, price: 38.00 }
        ],
        total: 306.00,
        method: PAYMENT_METHODS.UPI,
        notes: 'Refill prescription'
      }
    ];

    for (const s of salesData) {
      let saleDoc = await ph.Sale.findOne({ sale_id: s.sale_id });
      if (!saleDoc) {
        saleDoc = await ph.Sale.create({
          sale_id: s.sale_id,
          customer: customerDocMap[s.customer_id]._id,
          user: phStaffUser._id,
          sale_date: new Date(s.date),
          total_amount: toDecimal128(s.total),
          notes: s.notes
        });

        for (let i = 0; i < s.items.length; i++) {
          const item = s.items[i];
          const batchDoc = phBatchDocMap[item.med];
          await ph.SaleItem.create({
            sale_item_id: `${s.sale_id}-${i + 1}`,
            sale: saleDoc._id,
            batch: batchDoc._id,
            quantity: item.qty,
            unit_price: toDecimal128(item.price),
            subtotal: toDecimal128(item.qty * item.price)
          });
        }

        await ph.Payment.create({
          payment_id: 'PAY-' + s.sale_id,
          sale: saleDoc._id,
          method: s.method,
          amount: toDecimal128(s.total),
          payment_date: new Date(s.date)
        });
      }
    }
    console.log(`  -> Configured ${salesData.length} authentic POS counter billing records with GST totals & payments`);

    // =========================================================================
    // 7. PHARMACY OPERATIONAL ALERTS
    // =========================================================================
    console.log('\n[Phase 7] Seeding Pharmacy Operational Compliance Alerts...');

    const insMedDoc = await ph.Medicine.findOne({ medicine_id: 'MED-INS-100' });
    const amxMedDoc = await ph.Medicine.findOne({ medicine_id: 'MED-AMX-500' });

    const alertsToSeed = [
      {
        alert_id: 'ALT-IND-001',
        medicine: insMedDoc._id,
        alert_type: ALERT_TYPES.LOW_STOCK,
        message: 'Cold chain alert: Insulin Glargine 100 IU/ml stock is at 20 units (reorder threshold is 25 units). Automatic replenishment recommended.',
        resolved: false,
        created_at: new Date('2026-11-23T08:00:00Z')
      },
      {
        alert_id: 'ALT-IND-002',
        medicine: amxMedDoc._id,
        alert_type: ALERT_TYPES.EXPIRING_SOON,
        message: 'FEFO advisory: Amoxicillin 500mg Batch SUN-AMX-2601 shelf life compliance scheduled for review.',
        resolved: false,
        created_at: new Date('2026-11-22T09:30:00Z')
      }
    ];

    for (const a of alertsToSeed) {
      await ph.Alert.findOneAndUpdate({ alert_id: a.alert_id }, a, { upsert: true, new: true });
    }
    console.log('  -> Configured 2 active pharmacy alerts (Low Stock & FEFO compliance)');

    // =========================================================================
    // 8. MULTI-TENANT SYNC (Tenant DBs)
    // =========================================================================
    console.log('\n[Phase 8] Synchronizing Tenant Databases...');
    const tenantDbNames = ['pharmacy_pharm_ind_01', 'pharmacy_pharm_kor_02'];
    for (const tDb of tenantDbNames) {
      try {
        const tConn = await getPharmacyConnection(tDb);
        const tPh = getPharmacyModels(tConn);
        for (const m of masterMedicines) {
          await tPh.Medicine.findOneAndUpdate(
            { medicine_id: m.medicine_id },
            { ...m, reorder_level: 25 },
            { upsert: true }
          );
        }
        console.log(`  -> Synced 7 medicines to tenant database: "${tDb}"`);
      } catch (tErr) {
        console.warn(`  ! Note: Could not sync tenant ${tDb}:`, tErr.message);
      }
    }

    console.log('\n================================================================');
    console.log(' REALISTIC DATASET SEEDING SUCCESSFULLY COMPLETED! ✓');
    console.log('================================================================');
    console.log(' Central Warehouse Accounts:');
    console.log('   - Warehouse Admin: username="admin", password="Password@123"');
    console.log('   - Warehouse Staff: username="whstaff", password="Password@123"');
    console.log(' Branch Pharmacy Accounts (Apollo Care Pharmacy - Indiranagar):');
    console.log('   - Pharmacy Admin: username="pharmadmin", password="Password@123"');
    console.log('   - Pharmacy Staff: username="phstaff", password="Password@123"');
    console.log(' Ready-to-Test Features:');
    console.log('   - Inward Stock Receipt: Use Transfer ID "TRF-IND-9901" in phstaff dashboard');
    console.log('   - Create Stock Transfer: Use Pending Supply Request "REQ-IND-9902" in whstaff dashboard');
    console.log('================================================================\n');

  } catch (err) {
    console.error('✗ Seeding failed with error:', err);
    process.exitCode = 1;
  } finally {
    await disconnectAllDatabases();
  }
}

if (require.main === module) {
  seedRealisticDataset();
}

module.exports = seedRealisticDataset;

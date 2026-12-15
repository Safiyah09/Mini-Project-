const { getWarehouseConnection } = require('../config/warehouseDatabase');
const { getPharmacyConnection } = require('../config/pharmacyDatabase');
const { getWarehouseModels } = require('../models/warehouse');
const { getPharmacyModels } = require('../models/pharmacy');

const REAL_WORLD_PRICES = {
  'MED-PCM-500': {
    name: 'Paracetamol',
    dosage: '500mg',
    formulation: 'Tablet',
    category: 'Analgesic',
    manufacturer: 'Cipla Ltd.',
    unit_price: 32.50, // ₹32.50 per strip of 10
    reorder_level: 25
  },
  'MED-AMX-500': {
    name: 'Amoxicillin',
    dosage: '500mg',
    formulation: 'Capsule',
    category: 'Antibiotic',
    manufacturer: 'Sun Pharma',
    unit_price: 95.00, // ₹95.00 per strip of 10
    reorder_level: 20
  },
  'MED-AZI-250': {
    name: 'Azithromycin',
    dosage: '250mg',
    formulation: 'Tablet',
    category: 'Antibiotic',
    manufacturer: "Dr. Reddy's",
    unit_price: 118.00, // ₹118.00 per strip of 6
    reorder_level: 15
  },
  'MED-CET-010': {
    name: 'Cetirizine',
    dosage: '10mg',
    formulation: 'Tablet',
    category: 'Antihistamine',
    manufacturer: 'Cipla Ltd.',
    unit_price: 38.00, // ₹38.00 per strip of 10
    reorder_level: 25
  },
  'MED-INS-100': {
    name: 'Insulin Glargine',
    dosage: '100 IU/ml',
    formulation: 'Injection',
    category: 'Antidiabetic',
    manufacturer: 'Sanofi',
    unit_price: 680.00, // ₹680.00 per 3ml cartridge
    reorder_level: 10
  },
  'MED-PNT-40': {
    name: 'Pantoprazole 40mg',
    dosage: '40mg',
    formulation: 'Tablet',
    category: 'Antacid',
    manufacturer: 'Sun Pharma',
    unit_price: 115.00, // ₹115.00 per strip of 15
    reorder_level: 20
  },
  'MED-MET-500': {
    name: 'Metformin 500mg',
    dosage: '500mg',
    formulation: 'Tablet',
    category: 'Antidiabetic',
    manufacturer: 'USV',
    unit_price: 42.50, // ₹42.50 per strip of 20
    reorder_level: 30
  }
};

async function deduplicateAndPrice() {
  console.log('================================================================');
  console.log(' CLEANING DUPLICATE MEDICINES & UPDATING REAL-WORLD PRICES');
  console.log('================================================================');

  // 1. WAREHOUSE CLEANUP
  console.log('\n[1/3] Processing Central Warehouse Database ("warehouse")...');
  const whConn = await getWarehouseConnection();
  const wh = getWarehouseModels(whConn);

  // Ensure canonical medicines exist in warehouse with real-world prices
  const canonicalWhMap = {};
  for (const [medId, data] of Object.entries(REAL_WORLD_PRICES)) {
    let doc = await wh.Medicine.findOne({ medicine_id: medId });
    if (!doc) {
      doc = await wh.Medicine.create({
        medicine_id: medId,
        name: data.name,
        dosage: data.dosage,
        formulation: data.formulation,
        category: data.category,
        manufacturer: data.manufacturer,
        unit_price: data.unit_price,
        isActive: true
      });
      console.log(`  + Created canonical warehouse medicine: ${data.name} (${medId}) at ₹${data.unit_price}`);
    } else {
      doc.name = data.name;
      doc.dosage = data.dosage;
      doc.formulation = data.formulation;
      doc.category = data.category;
      doc.manufacturer = data.manufacturer;
      doc.unit_price = data.unit_price;
      doc.isActive = true;
      await doc.save();
      console.log(`  ✓ Updated canonical warehouse medicine: ${data.name} (${medId}) to ₹${data.unit_price}`);
    }
    canonicalWhMap[medId] = doc;
  }

  const pcmWhCanonical = canonicalWhMap['MED-PCM-500'];

  // Identify duplicate & mock medicines in warehouse
  const allWhMeds = await wh.Medicine.find();
  let whDeletedCount = 0;
  for (const med of allWhMeds) {
    if (REAL_WORLD_PRICES[med.medicine_id]) continue; // Skip canonical

    const isParacetamolDup = med.name.toLowerCase().includes('paracetamol');
    const isMock = med.medicine_id.startsWith('MED-FEFO-') ||
                   med.medicine_id.startsWith('MED-DUP-') ||
                   med.name.toLowerCase().includes('duplicate') ||
                   med.name === 'abc' ||
                   med.medicine_id === 'MED-973877';

    if (isParacetamolDup || isMock) {
      const targetCanonical = isParacetamolDup ? pcmWhCanonical : null;
      if (targetCanonical) {
        // Re-link referencing documents to canonical medicine
        await wh.Batch.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
        await wh.PurchaseOrderItem.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
        await wh.RequestItem.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
      }
      await wh.Medicine.deleteOne({ _id: med._id });
      whDeletedCount++;
      console.log(`  - Removed duplicate warehouse med: "${med.name}" (${med.medicine_id}) [re-linked: ${!!targetCanonical}]`);
    } else {
      // Non-canonical real medicine: ensure price is at least ₹30 (no 0 or 1 rupee)
      if (!med.unit_price || med.unit_price < 2) {
        med.unit_price = 35.00;
        await med.save();
        console.log(`  * Updated price for "${med.name}" to ₹35.00`);
      }
    }
  }
  console.log(`  => Total duplicate warehouse medicines removed: ${whDeletedCount}`);

  // 2. PHARMACY CLEANUP (Default "pharmacy" DB)
  console.log('\n[2/3] Processing Pharmacy Database ("pharmacy")...');
  const phConn = await getPharmacyConnection();
  const ph = getPharmacyModels(phConn);

  const canonicalPhMap = {};
  for (const [medId, data] of Object.entries(REAL_WORLD_PRICES)) {
    let doc = await ph.Medicine.findOne({ medicine_id: medId });
    if (!doc) {
      doc = await ph.Medicine.create({
        medicine_id: medId,
        name: data.name,
        dosage: data.dosage,
        formulation: data.formulation,
        category: data.category,
        manufacturer: data.manufacturer,
        unit_price: data.unit_price,
        reorder_level: data.reorder_level,
        isActive: true
      });
      console.log(`  + Created canonical pharmacy medicine: ${data.name} (${medId}) at ₹${data.unit_price}`);
    } else {
      doc.name = data.name;
      doc.dosage = data.dosage;
      doc.formulation = data.formulation;
      doc.category = data.category;
      doc.manufacturer = data.manufacturer;
      doc.unit_price = data.unit_price;
      doc.reorder_level = data.reorder_level;
      doc.isActive = true;
      await doc.save();
      console.log(`  ✓ Updated canonical pharmacy medicine: ${data.name} (${medId}) to ₹${data.unit_price}`);
    }
    canonicalPhMap[medId] = doc;
  }

  const pcmPhCanonical = canonicalPhMap['MED-PCM-500'];

  // Identify duplicate & mock medicines in pharmacy
  const allPhMeds = await ph.Medicine.find();
  let phDeletedCount = 0;
  for (const med of allPhMeds) {
    if (REAL_WORLD_PRICES[med.medicine_id]) continue; // Skip canonical

    const isParacetamolDup = med.name.toLowerCase().includes('paracetamol');
    const isMock = med.medicine_id.startsWith('MED-FEFO-') ||
                   med.medicine_id.startsWith('MED-PH-DUP-') ||
                   med.name.toLowerCase().includes('general medicine') ||
                   med.name.toLowerCase().includes('dup med');

    if (isParacetamolDup || isMock) {
      const targetCanonical = isParacetamolDup ? pcmPhCanonical : null;
      if (targetCanonical) {
        // Re-link referencing documents
        await ph.Batch.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
        await ph.Alert.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
        await ph.RequestItem.updateMany({ medicine: med._id }, { medicine: targetCanonical._id });
      }
      await ph.Medicine.deleteOne({ _id: med._id });
      phDeletedCount++;
      console.log(`  - Removed duplicate pharmacy med: "${med.name}" (${med.medicine_id}) [re-linked: ${!!targetCanonical}]`);
    } else {
      if (!med.unit_price || med.unit_price < 2) {
        med.unit_price = 35.00;
        await med.save();
        console.log(`  * Updated price for "${med.name}" to ₹35.00`);
      }
    }
  }
  console.log(`  => Total duplicate pharmacy medicines removed: ${phDeletedCount}`);

  // 3. TENANT PHARMACY DATABASES CLEANUP (pharmacy_pharm_ind_01, pharmacy_pharm_kor_02)
  console.log('\n[3/3] Checking Tenant Pharmacy Databases...');
  for (const tenantId of ['pharmacy_pharm_ind_01', 'pharmacy_pharm_kor_02']) {
    try {
      const tConn = await getPharmacyConnection(tenantId);
      const tPh = getPharmacyModels(tConn);
      for (const [medId, data] of Object.entries(REAL_WORLD_PRICES)) {
        let tDoc = await tPh.Medicine.findOne({ medicine_id: medId });
        if (tDoc) {
          tDoc.unit_price = data.unit_price;
          await tDoc.save();
        }
      }
      // Ensure no 0 or 1 price
      await tPh.Medicine.updateMany({ $or: [{ unit_price: { $lt: 2 } }, { unit_price: null }] }, { $set: { unit_price: 32.50 } });
      console.log(`  ✓ Updated tenant prices for ${tenantId}`);
    } catch (e) {
      console.warn(`  ! Note for ${tenantId}: ${e.message}`);
    }
  }

  // 4. VERIFY FINAL DATABASE STATE
  console.log('\n================================================================');
  console.log(' FINAL CLEAN MEDICINE CATALOG IN DATABASE:');
  console.log('================================================================');
  const finalWhMeds = await wh.Medicine.find().lean();
  console.log('\nCentral Warehouse Medicines (' + finalWhMeds.length + ' distinct entries):');
  finalWhMeds.forEach(m => {
    console.log(`  • [${m.medicine_id}] ${m.name} (${m.dosage}, ${m.formulation}) - Manufacturer: ${m.manufacturer} -> ₹${m.unit_price}`);
  });

  const finalPhMeds = await ph.Medicine.find().lean();
  console.log('\nBranch Pharmacy Medicines (' + finalPhMeds.length + ' distinct entries):');
  finalPhMeds.forEach(m => {
    console.log(`  • [${m.medicine_id}] ${m.name} (${m.dosage}, ${m.formulation}) - Manufacturer: ${m.manufacturer} -> ₹${m.unit_price}`);
  });

  console.log('\n✓ DATABASE MIGRATION COMPLETED SUCCESSFULLY!');
  process.exit(0);
}

deduplicateAndPrice().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});

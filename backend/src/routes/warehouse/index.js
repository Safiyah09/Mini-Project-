const express = require('express');
const router = express.Router();

const authRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/authRoutes');
const roleRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/roleRoutes');
const supplierRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/supplierRoutes');
const medicineRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/medicineRoutes');
const batchRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/batchRoutes');
const storageLocationRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/storageLocationRoutes');
const pharmacyRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/pharmacyRoutes');
const userRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/userRoutes');
const purchaseOrderRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/purchaseOrderRoutes');
const goodsReceiptRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/goodsReceiptRoutes');
const warehouseStockRoutes = require('../../../../engines/E3_Batch_Inventory_Alert/backend/routes/warehouse/warehouseStockRoutes');
const stockAdjustmentRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/stockAdjustmentRoutes');
const supplyRequestRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/supplyRequestRoutes');
const stockTransferRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/stockTransferRoutes');
const invoiceRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/invoiceRoutes');
const paymentRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/paymentRoutes');
const returnRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/returnRoutes');
const auditLogRoutes = require('../../../../engines/E4_Concurrent_Transaction_Quality/backend/routes/warehouse/auditLogRoutes');
const reportRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/warehouse/reportRoutes');
const serviceRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/serviceRoutes');
const discrepancyRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/warehouse/discrepancyRoutes');
const alertRoutes = require('../../../../engines/E3_Batch_Inventory_Alert/backend/routes/warehouse/alertRoutes');
const statsRoutes = require('../../../../shared/common_services/warehouse/statsRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/roles', roleRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/medicines', medicineRoutes);
router.use('/batches', batchRoutes);
router.use('/locations', storageLocationRoutes);
router.use('/pharmacies', pharmacyRoutes);
router.use('/users', userRoutes);
router.use('/purchase-orders', purchaseOrderRoutes);
router.use('/goods-receipts', goodsReceiptRoutes);
router.use('/stocks', warehouseStockRoutes);
router.use('/adjustments', stockAdjustmentRoutes);
router.use('/supply-requests', supplyRequestRoutes);
router.use('/transfers', stockTransferRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/payments', paymentRoutes);
router.use('/returns', returnRoutes);
router.use('/audit-logs', auditLogRoutes);
router.use('/reports', reportRoutes);
router.use('/service', serviceRoutes);
router.use('/discrepancies', discrepancyRoutes);
router.use('/alerts', alertRoutes);
router.use('/stats', statsRoutes);

// Transaction Ledger & Reconciliation Aliases
const ledgerService = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/services/warehouse/ledgerService');
const { warehouseContext, authenticateWarehouse } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');

router.get('/ledger/reconciliation', warehouseContext, authenticateWarehouse, async (req, res, next) => {
  try {
    const results = await ledgerService.reconcileAllStocks(req.models);
    return res.json({
      success: true,
      statusCode: 200,
      data: {
        reconciliation: results.reconciliations || (Array.isArray(results) ? results : []),
        total_batches: results.total_batches,
        reconciled_batches: results.reconciled_batches,
        variance_count: results.variance_count
      },
      message: 'Reconciliation audit completed'
    });
  } catch (err) {
    next(err);
  }
});

router.get('/ledger', warehouseContext, authenticateWarehouse, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const ledger = await req.models.TransactionLedger.find({})
      .sort({ created_at: -1 })
      .limit(limit)
      .populate('medicine_id batch_id user_id');
    return res.json({
      success: true,
      statusCode: 200,
      data: { ledger },
      message: 'Ledger entries retrieved'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

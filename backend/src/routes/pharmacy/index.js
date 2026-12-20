const express = require('express');
const router = express.Router();

const authRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/pharmacy/authRoutes');
const roleRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/pharmacy/roleRoutes');
const customerRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/customerRoutes');
const medicineRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/medicineRoutes');
const batchRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/batchRoutes');
const stockRoutes = require('../../../../engines/E3_Batch_Inventory_Alert/backend/routes/pharmacy/stockRoutes');
const statsRoutes = require('../../../../shared/common_services/pharmacy/statsRoutes');
const userRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/pharmacy/userRoutes');
const supplyRequestRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/pharmacy/supplyRequestRoutes');
const stockReceiptRoutes = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/routes/pharmacy/stockReceiptRoutes');
const saleRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/saleRoutes');
const salesReturnRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/salesReturnRoutes');
const stockAdjustmentRoutes = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/routes/pharmacy/stockAdjustmentRoutes');
const alertRoutes = require('../../../../engines/E3_Batch_Inventory_Alert/backend/routes/pharmacy/alertRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/roles', roleRoutes);
router.use('/customers', customerRoutes);
router.use('/medicines', medicineRoutes);
router.use('/batches', batchRoutes);
router.use('/stocks', stockRoutes);
router.use('/stats', statsRoutes);
router.use('/users', userRoutes);
router.use('/supply-requests', supplyRequestRoutes);
router.use('/receipts', stockReceiptRoutes);
router.use('/sales', saleRoutes);
router.use('/returns', salesReturnRoutes);
router.use('/adjustments', stockAdjustmentRoutes);
router.use('/alerts', alertRoutes);

module.exports = router;

const express = require('express');
const router = express.Router();
const returnController = require('../../controllers/warehouse/returnController');
const { authenticateWarehouse } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');
const { authorizeRoles } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/roleMiddleware');
const idempotencyMiddleware = require('../../../../E4_Concurrent_Transaction_Quality/backend/middleware/idempotencyMiddleware');

router.use(authenticateWarehouse);

router.post('/supplier', idempotencyMiddleware, authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER'), returnController.createSupplierReturn);
router.get('/supplier', authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER', 'AUDITOR'), returnController.getAllSupplierReturns);

router.post('/pharmacy', idempotencyMiddleware, authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER'), returnController.createPharmacyReturn);
router.get('/pharmacy', authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER', 'AUDITOR'), returnController.getAllPharmacyReturns);

module.exports = router;

const express = require('express');
const router = express.Router();
const adjController = require('../../controllers/warehouse/stockAdjustmentController');
const { warehouseContext, authenticateWarehouse } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');
const { authorizeRoles } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/roleMiddleware');
const idempotencyMiddleware = require('../../../../E4_Concurrent_Transaction_Quality/backend/middleware/idempotencyMiddleware');

router.use(warehouseContext);
router.use(authenticateWarehouse);

router.get('/', adjController.getAllAdjustments);
router.post('/', idempotencyMiddleware, authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER'), adjController.createAdjustment);

module.exports = router;

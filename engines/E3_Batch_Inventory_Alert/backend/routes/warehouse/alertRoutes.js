const express = require('express');
const router = express.Router();
const statsController = require('../../../../../shared/common_services/warehouse/statsController');
const { warehouseContext, authenticateWarehouse } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');

router.use(warehouseContext);
router.use(authenticateWarehouse);

router.get('/', statsController.getWarehouseAlerts);

module.exports = router;

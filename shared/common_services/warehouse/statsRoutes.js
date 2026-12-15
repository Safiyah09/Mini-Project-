const express = require('express');
const router = express.Router();
const statsController = require('./statsController');
const { warehouseContext, authenticateWarehouse } = require('../../../engines/E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');

router.use(warehouseContext);
router.use(authenticateWarehouse);

router.get('/summary', statsController.getWarehouseStats);

module.exports = router;

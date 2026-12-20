const express = require('express');
const router = express.Router();
const saleController = require('../../controllers/pharmacy/saleController');
const { pharmacyContext, authenticatePharmacy } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');
const idempotencyMiddleware = require('../../../../E4_Concurrent_Transaction_Quality/backend/middleware/idempotencyMiddleware');

router.use(pharmacyContext);
router.use(authenticatePharmacy);

router.get('/', saleController.getAllSales);
router.post('/', idempotencyMiddleware, saleController.createSale);

module.exports = router;

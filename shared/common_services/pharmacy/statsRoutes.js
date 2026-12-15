const express = require('express');
const router = express.Router();
const statsController = require('./statsController');
const { pharmacyContext, authenticatePharmacy } = require('../../../engines/E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');

router.use(pharmacyContext);
router.use(authenticatePharmacy);

router.get('/summary', statsController.getPharmacyStats);

module.exports = router;

const express = require('express');
const router = express.Router();
const batchController = require('../../controllers/pharmacy/batchController');
const { pharmacyContext, authenticatePharmacy } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');
const { authorizeRoles } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/roleMiddleware');

router.use(pharmacyContext);
router.use(authenticatePharmacy);

router.get('/', batchController.getAllBatches);
router.post('/', authorizeRoles('PHARMACY_ADMIN', 'PHARMACIST'), batchController.createBatch);

module.exports = router;

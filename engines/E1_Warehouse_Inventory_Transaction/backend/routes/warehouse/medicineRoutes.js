const express = require('express');
const router = express.Router();
const medicineController = require('../../controllers/warehouse/medicineController');
const { warehouseContext, authenticateWarehouse } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/authMiddleware');
const { authorizeRoles } = require('../../../../E2_Pharmacy_Order_Dispatch/backend/middleware/roleMiddleware');

router.use(warehouseContext);
router.use(authenticateWarehouse);

router.get('/', medicineController.getAllMedicines);
router.get('/:id', medicineController.getMedicineById);
router.post('/', authorizeRoles('WAREHOUSE_ADMIN', 'PROCUREMENT_OFFICER', 'INVENTORY_MANAGER'), medicineController.createMedicine);
router.put('/:id', authorizeRoles('WAREHOUSE_ADMIN', 'PROCUREMENT_OFFICER', 'INVENTORY_MANAGER'), medicineController.updateMedicine);
router.delete('/:id', authorizeRoles('WAREHOUSE_ADMIN', 'INVENTORY_MANAGER'), medicineController.deleteMedicine);

module.exports = router;

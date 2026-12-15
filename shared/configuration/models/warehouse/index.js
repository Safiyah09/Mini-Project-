const { getRoleModel, roleSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/Role');
const { getUserModel, userSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/User');
const { getSupplierModel, supplierSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/Supplier');
const { getMedicineModel, medicineSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/Medicine');
const { getPurchaseOrderModel, purchaseOrderSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/PurchaseOrder');
const { getPurchaseOrderItemModel, purchaseOrderItemSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/PurchaseOrderItem');
const { getGoodsReceiptModel, goodsReceiptSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/GoodsReceipt');
const { getGoodsReceiptItemModel, goodsReceiptItemSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/GoodsReceiptItem');
const { getSupplierReturnModel, supplierReturnSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/SupplierReturn');
const { getBatchModel, batchSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/Batch');
const { getStorageLocationModel, storageLocationSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/StorageLocation');
const { getWarehouseStockModel, warehouseStockSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/WarehouseStock');
const { getStockAdjustmentModel, stockAdjustmentSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/StockAdjustment');
const { getAuditLogModel, auditLogSchema } = require('../../../../engines/E4_Concurrent_Transaction_Quality/backend/models/warehouse/AuditLog');
const { getPharmacyModel, pharmacySchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/Pharmacy');
const { getSupplyRequestModel, supplyRequestSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/SupplyRequest');
const { getRequestItemModel, requestItemSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/RequestItem');
const { getStockTransferModel, stockTransferSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/StockTransfer');
const { getTransferItemModel, transferItemSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/TransferItem');
const { getPharmacyReturnModel, pharmacyReturnSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/PharmacyReturn');
const { getInvoiceModel, invoiceSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/Invoice');
const { getPaymentModel, paymentSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/Payment');
const { getTransactionLedgerModel, transactionLedgerSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/warehouse/TransactionLedger');
const { getOrderStatusHistoryModel, orderStatusHistorySchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/OrderStatusHistory');
const { getReceiptDiscrepancyModel, receiptDiscrepancySchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/warehouse/ReceiptDiscrepancy');
const { getIdempotencyRecordModel, idempotencyRecordSchema } = require('../../../../engines/E4_Concurrent_Transaction_Quality/backend/models/common/IdempotencyRecord');

/**
 * Initializes and returns all Warehouse Mongoose models for a given connection
 * @param {import('mongoose').Connection} conn
 */
function getWarehouseModels(conn) {
  return {
    Role: getRoleModel(conn),
    User: getUserModel(conn),
    Supplier: getSupplierModel(conn),
    Medicine: getMedicineModel(conn),
    PurchaseOrder: getPurchaseOrderModel(conn),
    PurchaseOrderItem: getPurchaseOrderItemModel(conn),
    GoodsReceipt: getGoodsReceiptModel(conn),
    GoodsReceiptItem: getGoodsReceiptItemModel(conn),
    SupplierReturn: getSupplierReturnModel(conn),
    Batch: getBatchModel(conn),
    StorageLocation: getStorageLocationModel(conn),
    WarehouseStock: getWarehouseStockModel(conn),
    StockAdjustment: getStockAdjustmentModel(conn),
    AuditLog: getAuditLogModel(conn),
    Pharmacy: getPharmacyModel(conn),
    SupplyRequest: getSupplyRequestModel(conn),
    RequestItem: getRequestItemModel(conn),
    StockTransfer: getStockTransferModel(conn),
    TransferItem: getTransferItemModel(conn),
    PharmacyReturn: getPharmacyReturnModel(conn),
    Invoice: getInvoiceModel(conn),
    Payment: getPaymentModel(conn),
    TransactionLedger: getTransactionLedgerModel(conn),
    OrderStatusHistory: getOrderStatusHistoryModel(conn),
    ReceiptDiscrepancy: getReceiptDiscrepancyModel(conn),
    IdempotencyRecord: getIdempotencyRecordModel(conn)
  };
}

module.exports = {
  getWarehouseModels,
  schemas: {
    roleSchema,
    userSchema,
    supplierSchema,
    medicineSchema,
    purchaseOrderSchema,
    purchaseOrderItemSchema,
    goodsReceiptSchema,
    goodsReceiptItemSchema,
    supplierReturnSchema,
    batchSchema,
    storageLocationSchema,
    warehouseStockSchema,
    stockAdjustmentSchema,
    auditLogSchema,
    pharmacySchema,
    supplyRequestSchema,
    requestItemSchema,
    stockTransferSchema,
    transferItemSchema,
    pharmacyReturnSchema,
    invoiceSchema,
    paymentSchema,
    transactionLedgerSchema,
    orderStatusHistorySchema,
    receiptDiscrepancySchema
  }
};

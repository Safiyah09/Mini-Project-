const { getRoleModel, roleSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/Role');
const { getUserModel, userSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/User');
const { getCustomerModel, customerSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/Customer');
const { getMedicineModel, medicineSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/Medicine');
const { getBatchModel, batchSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/Batch');
const { getPharmacyStockModel, pharmacyStockSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/PharmacyStock');
const { getStockAdjustmentModel, stockAdjustmentSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/StockAdjustment');
const { getAlertModel, alertSchema } = require('../../../../engines/E3_Batch_Inventory_Alert/backend/models/pharmacy/Alert');
const { getSaleModel, saleSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/Sale');
const { getSaleItemModel, saleItemSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/SaleItem');
const { getPaymentModel, paymentSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/Payment');
const { getSalesReturnModel, salesReturnSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/SalesReturn');
const { getSupplyRequestModel, supplyRequestSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/SupplyRequest');
const { getRequestItemModel, requestItemSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/RequestItem');
const { getStockReceiptModel, stockReceiptSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/StockReceipt');
const { getReceiptItemModel, receiptItemSchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/ReceiptItem');
const { getTransactionLedgerModel, pharmacyLedgerSchema } = require('../../../../engines/E1_Warehouse_Inventory_Transaction/backend/models/pharmacy/TransactionLedger');
const { getOrderStatusHistoryModel, pharmacyOrderStatusHistorySchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/OrderStatusHistory');
const { getReceiptDiscrepancyModel, pharmacyReceiptDiscrepancySchema } = require('../../../../engines/E2_Pharmacy_Order_Dispatch/backend/models/pharmacy/ReceiptDiscrepancy');
const { getAuditLogModel, auditLogSchema } = require('../../../../engines/E4_Concurrent_Transaction_Quality/backend/models/pharmacy/AuditLog');
const { getIdempotencyRecordModel, idempotencyRecordSchema } = require('../../../../engines/E4_Concurrent_Transaction_Quality/backend/models/common/IdempotencyRecord');

/**
 * Initializes and returns all Pharmacy Mongoose models for a given connection
 * @param {import('mongoose').Connection} conn
 */
function getPharmacyModels(conn) {
  return {
    Role: getRoleModel(conn),
    User: getUserModel(conn),
    Customer: getCustomerModel(conn),
    Medicine: getMedicineModel(conn),
    Batch: getBatchModel(conn),
    PharmacyStock: getPharmacyStockModel(conn),
    StockAdjustment: getStockAdjustmentModel(conn),
    Alert: getAlertModel(conn),
    Sale: getSaleModel(conn),
    SaleItem: getSaleItemModel(conn),
    Payment: getPaymentModel(conn),
    SalesReturn: getSalesReturnModel(conn),
    SupplyRequest: getSupplyRequestModel(conn),
    RequestItem: getRequestItemModel(conn),
    StockReceipt: getStockReceiptModel(conn),
    ReceiptItem: getReceiptItemModel(conn),
    TransactionLedger: getTransactionLedgerModel(conn),
    OrderStatusHistory: getOrderStatusHistoryModel(conn),
    ReceiptDiscrepancy: getReceiptDiscrepancyModel(conn),
    AuditLog: getAuditLogModel(conn),
    IdempotencyRecord: getIdempotencyRecordModel(conn)
  };
}

module.exports = {
  getPharmacyModels,
  schemas: {
    roleSchema,
    userSchema,
    customerSchema,
    medicineSchema,
    batchSchema,
    pharmacyStockSchema,
    stockAdjustmentSchema,
    alertSchema,
    saleSchema,
    saleItemSchema,
    paymentSchema,
    salesReturnSchema,
    supplyRequestSchema,
    requestItemSchema,
    stockReceiptSchema,
    receiptItemSchema,
    pharmacyLedgerSchema,
    pharmacyOrderStatusHistorySchema,
    pharmacyReceiptDiscrepancySchema
  }
};

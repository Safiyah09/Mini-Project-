const { getWarehouseConnection } = require('../../src/config/warehouseDatabase');
const { getPharmacyConnection } = require('../../src/config/pharmacyDatabase');
const { getWarehouseModels } = require('../../src/models/warehouse');
const { getPharmacyModels } = require('../../src/models/pharmacy');

async function analyze() {
  const whConn = await getWarehouseConnection();
  const wh = getWarehouseModels(whConn);
  const phConn = await getPharmacyConnection();
  const ph = getPharmacyModels(phConn);

  console.log('================ WAREHOUSE MEDICINES ================');
  const whMeds = await wh.Medicine.find().lean();
  for (const m of whMeds) {
    const batches = await wh.Batch.countDocuments({ medicine: m._id });
    console.log(JSON.stringify({
      _id: m._id,
      med_id: m.medicine_id,
      name: m.name,
      dosage: m.dosage,
      manufacturer: m.manufacturer,
      batches
    }));
  }

  console.log('\n================ PHARMACY MEDICINES ================');
  const phMeds = await ph.Medicine.find().lean();
  for (const m of phMeds) {
    const batches = await ph.Batch.countDocuments({ medicine: m._id });
    console.log(JSON.stringify({
      _id: m._id,
      med_id: m.medicine_id,
      name: m.name,
      dosage: m.dosage,
      manufacturer: m.manufacturer,
      batches
    }));
  }

  process.exit(0);
}

analyze().catch(err => {
  console.error(err);
  process.exit(1);
});

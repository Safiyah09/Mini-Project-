const seedRealisticDataset = require('./seedRealisticDataset');

if (require.main === module) {
  seedRealisticDataset();
}

module.exports = seedRealisticDataset;

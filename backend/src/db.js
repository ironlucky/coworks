const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { seed } = require('./seedData');

const dbPath = path.join(__dirname, '..', 'coworks.db');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');

seed(db);

module.exports = db;

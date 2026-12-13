'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const pg = require('pg');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

// BIGINT (harga, anggaran) dikembalikan pg sebagai teks; ubah jadi angka agar JSON-nya number
pg.types.setTypeParser(20, value => parseInt(value, 10));

const sequelize = new Sequelize(config.database, config.username, config.password, config);

// Muat semua file model di folder ini secara otomatis
fs
    .readdirSync(__dirname)
    .filter(file => file.indexOf('.') !== 0 && file !== basename && file.slice(-3) === '.js')
    .forEach(file => {
        const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
        db[model.name] = model;
    });

// Hubungkan relasi antar model (fungsi associate di tiap model)
Object.keys(db).forEach(modelName => {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;

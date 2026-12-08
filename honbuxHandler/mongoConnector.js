const { MongoClient } = require('mongodb');

const mongoUser = process.env.MONGODB_USR || 'admin';
const mongoPass = encodeURIComponent(process.env.MONGODB_PWD || 'password');
const uri = `mongodb://${mongoUser}:${mongoPass}@localhost:27017/honbotdb?authSource=admin`;
const client = new MongoClient(uri);

const db = client.db('honbotdb');
const collections = {
    users: db.collection('users'),
    gameMetrics: db.collection('gameMetrics'),
    store: db.collection('store'),
    awards: db.collection('awards'),
    stonks: db.collection('stonks')
}
module.exports = { collections };
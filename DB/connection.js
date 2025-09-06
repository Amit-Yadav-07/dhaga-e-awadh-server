const mongoose = require('mongoose');

const connectWithDB = (uri) => {
    mongoose.connect(uri)
}

module.exports = connectWithDB;
const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    // define the structure of this collection
    name: String,
    genre: String,
    mood: String,
});

module.exports = mongoose.model('users', schema);
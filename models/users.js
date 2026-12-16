const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    // define the structure of this collection
    name: { type: String, required: true },
    genre: { type: String, required: true },
    mood: { type: String, required: true },
    rating: { type: Number, default: 0 },
    likes:  { type: Number, default: 0 }, 
}, { timestamps: true });

module.exports = mongoose.model('users', schema);
const mongoose = require('mongoose');


const cartItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 1 },
    size: { type: String },
    color: { type: String },
    images: [{ type: mongoose.Schema.Types.Mixed }], 
    image: { type: String } // Add this line as fallback
});

const cartSchema = new mongoose.Schema({
    sessionId: { type: String, required: true }, // Session or userId
    items: [cartItemSchema],
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);

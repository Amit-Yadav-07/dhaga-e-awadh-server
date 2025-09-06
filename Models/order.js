const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    user: { name: String, phone: String, email: String },
    shippingAddress: { address: String, city: String, state: String, pincode: String },
    products: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
            quantity: Number,
            size: String,
            price: Number,
            title: String,
        }
    ],
    amount: { type: Number },
    status: { type: String, enum: ["pending", "paid", "returned"], default: "pending" },
    paymentInfo: {
        razorpayOrderId: String,
        razorpayPaymentId: String,
        razorpaySignature: String,
    },
    logisticsInfo: {
        trackingId: String,
        courierName: String,
        shippedAt: Date,
    },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);

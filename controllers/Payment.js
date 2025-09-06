require('dotenv').config();
const Payment = require("../Models/Payment.js");
const Order = require("../Models/order.js");
const crypto = require("crypto");
const Razorpay = require('razorpay')
const instance = require('../server')
const Cart = require('../Models/cart.js')
const sendOrderMail = require("../utils/sendEmail.js");

const getKey = async (req, res) => {
    res.status(200).json({ key: process.env.RAZORPAY_KEY_ID });
};

// Create Razorpay Order
const checkout = async (req, res) => {

    try {
        const { amount, orderId } = req.body; // 🟢 dono chahiye
        // console.log(req.body);

        if (!amount || !orderId) {
            return res.status(400).json({ message: "Amount and orderId required" });
        }

        const options = {
            amount: Number(amount * 100), // paise me
            currency: "INR",
            notes: { _id: orderId } // 🟢 MongoDB order id
        };

        const razorpayOrder = await instance.orders.create(options);

        // 🟢 DB Order update karo razorpayOrderId ke sath
        await Order.findByIdAndUpdate(orderId, {
            razorpayOrderId: razorpayOrder.id,
        });

        return res.status(200).json({ success: true, order: razorpayOrder });
    } catch (err) {
        console.error("Checkout Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// Verify Payment
const paymentVerification = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const { orderId } = req.query; // frontend se query string me orderId aayega

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // 🔹 Verify Razorpay signature
        const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET);
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generated_signature = hmac.digest("hex");

        const isAuthentic = generated_signature === razorpay_signature;

        if (!isAuthentic) {
            return res.status(400).send("Invalid payment signature ❌");
        }

        // 🔹 Update existing order with payment info
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        order.paymentInfo = {
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature
        };
        order.status = "paid";
        await order.save();

        // 🟢 Send mail only on success
        await sendOrderMail(order);


        // agar session based cart hai
        if (req.session) {
            req.session.cart = [];
            await req.session.save();
        }

        // agar DB me user cart hai
        await Cart.deleteMany({ userId: order.userId });

        // 🔹 Redirect to frontend success page
        return res.redirect(
            `http://localhost:5173/paymentsuccess?reference=${razorpay_payment_id}`
        );

    } catch (err) {
        console.error("Payment Verification Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};

module.exports = { checkout, paymentVerification, getKey };

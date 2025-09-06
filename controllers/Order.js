const Order = require("../Models/order");
const nodemailer = require("nodemailer");
const Cart = require('../Models/cart')

const createOrder = async (req, res) => {
    try {
        const { user, shippingAddress, products, amount } = req.body;
        // console.log(products);

        if (!products || products.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        // 🟢 Step 1: Save order
        const order = new Order({
            user,
            shippingAddress,
            products,
            amount,
            status: "pending",
            paymentInfo: {},
        });

        await order.save();

        // 🟢 Step 5: Response
        res.status(201).json({
            success: true,
            orderId: order._id,
            message: "Order placed successfully & mail sent",
            order,
        });

    } catch (err) {
        console.error("Order create error:", err);
        res.status(500).json({ error: err.message });
    }
};

module.exports = createOrder;

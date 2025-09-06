require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require('express-session');
const bodyParser = require("body-parser");
const connectWithDB = require('./DB/connection');
const path = require("path");
const Razorpay = require("razorpay");
const cookieParser = require("cookie-parser");

const app = express();

// // razorpay configuration
const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET,
});

module.exports = instance

// module.exports = instance

// ✅ CORS config (only once)
app.use(
    cors({
        origin: 'http://localhost:5173', // your React frontend URL
        credentials: true,
    })
);

// ✅ Session config (secure:false for localhost HTTP)
app.use(
    session({
        secret: process.env.SESSION_SECRET || 'your-secret',
        resave: false,
        saveUninitialized: true,
        cookie: {
            secure: false, // ✅ true only in production with HTTPS
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
        },
    })
);

// ✅ Body parser & JSON parser
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());



// ✅ Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Routes
// const authRoutes = require("./Routes/authRoutes");
const productRoute = require('./Routes/products');
const cartRoutes = require('./Routes/CartRoute');
const orderRoute = require('./Routes/orderRoute')
const paymentRoute = require('./Routes/PaymentRoute')


// app.use("/api/auth", authRoutes);
app.use("/api/v1", productRoute);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoute);
app.use("/api/payment", paymentRoute);

// ✅ Cloudinary config
const cloudinary = require('cloudinary').v2;
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ✅ Start server after DB connection
const port = process.env.PORT || 5000;

const start = async () => {
    await connectWithDB(process.env.MONGO_URI);
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
};

start();

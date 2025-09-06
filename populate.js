require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./Models/products");
const cloudinary = require("./utils/cloudinary");
const fs = require("fs");
const path = require("path");

const MONGO_URI = process.env.MONGO_URI;
const UPLOAD_DIR = path.join(__dirname, "assets"); // Put your images here

const dummyProducts = [
    {
        title: "Naruto Hoodie",
        description: "High-quality cotton hoodie with Naruto print",
        price: 799,
        category: "Anime",
        sizes: ["S", "M", "L"],
        // colors: ["Black", "White"],
        image: ["DEV01581.jpg", "DEV01583.jpg"],
    },
    {
        title: "One Piece T-shirt",
        description: "Luffy gear-5 printed tee",
        price: 599,
        category: "Anime",
        sizes: ["S", "M", "L"],
        // colors: ["White"],
        image: ["DEV01584.jpg", "DEV01592.jpg"],
    },
];

async function uploadImage(fileName) {
    try {
        const filePath = path.join(UPLOAD_DIR, fileName);
        const result = await cloudinary.uploader.upload(filePath, {
            folder: "dhagaeawadh-products",
        });
        // console.log(result);
        return {
            public_id: result.public_id,
            url: result.secure_url,
        };
    } catch (error) {
        console.error(`❌ Failed to upload ${fileName}:`, error);
        throw error; // propagate error
    }
}

async function populate() {
    try {


        await mongoose.connect(MONGO_URI);
        console.log("✅ MongoDB connected");

        await Product.deleteMany(); // optional: clean old data
        console.log("🧹 Old products deleted");

        for (const product of dummyProducts) {
            const imageUploads = [];
            for (const file of product.image) {
                const uploadResult = await uploadImage(file);
                imageUploads.push(uploadResult);
            }

            const newProduct = new Product({
                title: product.title,
                description: product.description,
                price: product.price,
                category: product.category,
                sizes: product.sizes,
                colors: product.colors,
                images: imageUploads,
            });

            await newProduct.save();
            console.log(`✅ Uploaded: ${newProduct}`);
        }

        console.log("🎉 All products uploaded successfully!");
        await mongoose.disconnect();
        process.exit();
    } catch (error) {
        console.error("❌ Error in populate script:", error);
        await mongoose.disconnect();
        process.exit(1);
    }
}

// Global error catch
process.on("unhandledRejection", (err) => {
    console.error("💥 Unhandled Rejection:", err);
    process.exit(1);
});

populate();

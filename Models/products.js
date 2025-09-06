const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    price: {
        type: Number,
        required: true,
    },
    fabric: {
        type: String,
        required: true
    },
    category: {
        type: String,
        // enum: ["suit", "kurti"]
        required: true,
        trim: true
    }
    ,
    sizes: {
        type: ["S", "M", "L", "XL"],
        default: [],
    },
    quantity: {
        type: Number,
        default: 10,
        required: true
    },
    color: {
        type: String,
        required: true
        // default: [],
    },
    images: [
        {
            public_id: {
                type: String,
                required: true,
            },
            url: {
                type: String,
                required: true,
            },
        },
    ],
}, {
    timestamps: true,
});

module.exports = mongoose.model("Product", productSchema);

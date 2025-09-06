
const productModal = require("../Models/products");
const upload = require("../middleware/upload");
const path = require("path");
const { StatusCodes } = require('http-status-codes')
const cloudinary = require('cloudinary')
const fs = require('fs')

const uploadProduct = async (req, res) => {

    try {
        // const { title, description, price, category, sizes, colors } = req.body;
        // console.log(title);

        const uploadProducts = await productModal.create(req.body)
        // console.log(uploadProduct);

        res.status(201).json({ success: true, uploadProducts });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server Error" });
    }
};



// all Products
const getAllProducts = async (req, res) => {
    const products = await productModal.find({});
    res.json(products);
};


// single product
const singleProduct = async (req, res) => {

    const { id } = req.params
    // console.log(id);

    try {
        const product = await productModal.findById(id);

        if (!product) {
            return res.status(StatusCodes.NOT_FOUND).json({ msg: `no product with id ${id}` })
        }
        return res.status(StatusCodes.OK).json({ product })

    } catch (error) {
        console.log(error);
    }

}

// editProducts
const editProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const updatedProduct = await productModal.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedProduct) {
            return res.status(StatusCodes.NOT_FOUND).json({ msg: `no product with id ${id}` })
        }
        return res.status(StatusCodes.OK).json({ msg: 'product modified', updatedProduct });

    } catch (error) {
        console.log(error);
    }
}


// image uploader
const imageUploader = async (req, res) => {
    // console.log('image controller');
    const { id } = req.params;

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ msg: "No files uploaded" });
    }

    try {
        const uploadedImages = [];

        for (const file of req.files) {
            const result = await cloudinary.uploader.upload(file.path);
            uploadedImages.push({
                public_id: result.public_id,
                url: result.secure_url,
            });

            // delete local file after upload
            fs.unlinkSync(file.path);
        }

        const updatedProduct = await productModal.findByIdAndUpdate(
            id,
            { $push: { images: { $each: uploadedImages } } }, // Append new images
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ msg: "Product not found" });
        }

        res.status(200).json({
            msg: "Images uploaded successfully",
            images: uploadedImages,
            updatedProduct,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Image upload failed" });
    }
};





module.exports = { getAllProducts, uploadProduct, imageUploader, singleProduct, editProduct };
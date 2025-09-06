const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const path = require("path");
const { uploadProduct, getAllProducts, imageUploader, singleProduct, editProduct } = require("../controllers/product");

router.post('/products', uploadProduct);
router.patch('/imageUpload/:id', upload.array('images', 5), imageUploader);
router.get('/allProducts', getAllProducts);
router.get('/singleProduct/:id', singleProduct);
router.patch('/editProduct/:id', editProduct)

module.exports = router;

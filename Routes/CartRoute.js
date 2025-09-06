const express = require("express");
const router = express.Router();
const { addToCart, getCart, removeFromCart, clearCart, increaseQuantity, decreaseQuantity } = require("../controllers/cart.js");

router.get("/", getCart);
router.post("/add", addToCart);
router.patch("/remove/:productId", removeFromCart);
router.post("/clear", clearCart);

router.patch("/increase/:productId", increaseQuantity);
router.patch("/decrease/:productId", decreaseQuantity);


module.exports = router;
const CartModal = require('../Models/cart.js')

// get cart
const getCart = async (req, res) => {
    try {
        const sessionId = req.sessionID;

        const cart = await CartModal.findOne({ sessionId });
        // console.log(cart);

        if (!cart) {
            return res.status(200).json({ success: true, cart: [] });
        }

        // console.log(cart.items);
        return res.status(200).json({ success: true, cart: cart.items });

    } catch (error) {
        console.error("Get Cart Error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

// add to cart

const addToCart = async (req, res) => {
    try {
        const { _id: productId, title, price, selectedSize, color, images, image } = req.body;
        const qty = 1; // Always start with 1 item in cart

        // Validate size if product has sizes
        if (!selectedSize) {
            return res.status(400).json({
                success: false,
                message: "Please select a size before adding to cart"
            });
        }

        const sessionId = req.sessionID;

        let cart = await CartModal.findOne({ sessionId });

        if (!cart) {
            cart = new CartModal({
                sessionId,
                items: [{
                    productId,
                    title,
                    price,
                    quantity: qty,
                    size: selectedSize,
                    color,
                    images: images || [],
                    image: image || null
                }]
            });
        } else {
            // Check if same product with same size & color already exists
            const existingItemIndex = cart.items.findIndex(item =>
                item.productId.toString() === productId.toString() &&
                item.size === selectedSize &&
                item.color === color &&
                item.title === title
            );

            if (existingItemIndex > -1) {
                cart.items[existingItemIndex].quantity += qty;
            } else {
                cart.items.push({
                    productId,
                    title,
                    price,
                    quantity: qty,
                    size: selectedSize,
                    color,
                    images: images || [],
                    image: image || null
                });
            }
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item added to cart successfully",
            cart: cart.items
        });

    } catch (error) {
        console.error("Add to Cart Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while adding to cart"
        });
    }
};


// remove cart

const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;
        const sessionId = req.sessionID; // same session ID jo addToCart me use hota hai

        let cart = await CartModal.findOne({ sessionId });

        if (!cart) {
            return res.status(404).json({ msg: "Cart not found" });
        }

        // Sirf matching productId ko remove karo
        cart.items = cart.items.filter(
            item => item.productId.toString() !== productId.toString()
        );

        await cart.save();

        return res.status(200).json({ cart: cart.items });
    } catch (error) {
        console.error("Remove from cart error:", error);
        return res.status(500).json({ msg: error.message });
    }
};


// clear cart
const clearCart = (req, res) => {
    req.session.cart = [];
    res.json({ success: true, cart: [] });
};

// increase Quantity

const increaseQuantity = async (req, res) => {
    try {
        const sessionId = req.sessionID; // Make sure sessionId is taken from session, not from req.body
        const { productId } = req.params; // Or req.params depending on your route setup
        console.log(productId);

        const cart = await CartModal.findOne({ sessionId });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        if (!cart.items) {
            return res.status(404).json({ message: "Cart items not found" });
        }

        const item = cart.items.find(
            (p) => p.productId.toString() === productId.toString()
        );

        if (!item) {
            return res.status(404).json({ message: "Product not in cart" });
        }

        item.quantity += 1;
        await cart.save();

        return res.json({ message: "Quantity increased", cart });
    } catch (error) {
        console.error("Increase Quantity Error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};


// decrease Quantity
const decreaseQuantity = async (req, res) => {
    try {
        const sessionId = req.sessionID;
        const { productId } = req.params;

        const cart = await CartModal.findOne({ sessionId });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        const item = cart.items.find(
            (p) => p.productId.toString() === productId.toString()
        );

        if (!item) {
            return res.status(404).json({ message: "Product not in cart" });
        }

        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            // quantity 1 thi, ab remove kar dena item ko
            cart.items = cart.items.filter(
                (p) => p.productId.toString() !== productId.toString()
            );
        }

        await cart.save();

        return res.json({ message: "Quantity decreased", cart });
    } catch (error) {
        console.error("Decrease Quantity Error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};



module.exports = { addToCart, getCart, removeFromCart, clearCart, decreaseQuantity, increaseQuantity }
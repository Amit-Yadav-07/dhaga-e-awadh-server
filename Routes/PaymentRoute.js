const express = require("express");
const { checkout, paymentVerification, getKey } = require("../controllers/Payment");
const router = express.Router();

router.get("/getkey", getKey);
router.post("/checkout", checkout);
router.post("/payment-verification", paymentVerification);

module.exports = router;

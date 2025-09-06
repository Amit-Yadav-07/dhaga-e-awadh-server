const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendOrderMail = async (order) => {
  try {
    const { user, shippingAddress, products, amount, _id } = order;

    // buyer + seller + logistics
    const recipients = [user.email, process.env.SHOP_EMAIL, process.env.LOGISTIC_EMAIL];

    const msg = {
      to: recipients,
      from: process.env.FROM_EMAIL,
      subject: `Order Confirmation - ${_id}`,
      html: `
        <h2>Hi ${user.name},</h2>
        <p>Thank you for your order!</p>
        <p><b>Order ID:</b> ${_id}</p>
        <p><b>Total Amount:</b> ₹${amount}</p>
        <h3>Shipping Address:</h3>
        <p>${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}</p>
        <h3>Products:</h3>
        <ul>
          ${products.map(p => `<li>${p.title} (${p.size || "Free Size"}) - ${p.quantity} x ₹${p.price}</li>`).join("")}
        </ul>
        <br/>
        <p>We will notify you once your order is shipped.</p>
      `
    };

    //   const msg = {
    //     to: recipients,
    //     from: {
    //       email: process.env.FROM_EMAIL,
    //       name: process.env.FROM_NAME,
    //     },
    //     subject: `Order Confirmation - ${_id}`,
    //     html: `
    //   <h2>Hi ${user.name},</h2>
    //   <p>Thank you for your order!</p>
    //   <p><b>Order ID:</b> ${_id}</p>
    //   <p><b>Total Amount:</b> ₹${amount}</p>

    //   <h3>Shipping Address:</h3>
    //   <p>${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}</p>

    //   <h3>Products:</h3>
    //   <ul>
    //     ${products.map(p => `
    //       <li>
    //         <img src="cid:${p._id}" alt="${p.title}" width="100" />
    //         ${p.title} (${p.size || "Free Size"}) - ${p.quantity} x ₹${p.price}
    //       </li>
    //     `).join("")}
    //   </ul>
    // `,
    //     attachments: products.map(p => ({
    //       filename: `${p.title}.jpg`,
    //       path: p.image,  // yaha tumhare server/public ka image path dena hoga
    //       cid: p._id      // cid ko HTML img tag ke andar use karte hai
    //     }))
    //   };


    await sgMail.sendMultiple(msg);
    console.log("✅ Order mail sent successfully!");
  } catch (err) {
    console.error("❌ Mail error:", err);
  }
};

module.exports = sendOrderMail;

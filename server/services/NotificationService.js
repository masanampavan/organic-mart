const nodemailer = require('nodemailer');

/**
 * NotificationService handles sending order confirmations via Email and SMS simulation.
 */
class NotificationService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // You can change this to your preferred service
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendOrderConfirmation(order) {
    const { customerInfo, items, total } = order;
    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[character]));
    const itemsList = items
      .map(item => `<li>${escapeHtml(item.name)} (${item.quantity}x) - ${escapeHtml(item.price)}</li>`)
      .join('');

    const emailContent = `
      <h1>Order Confirmation - Rajeswari's Pure Harvest</h1>
      <p>Hello ${escapeHtml(customerInfo.name)},</p>
      <p>Thank you for your order! We are preparing your farm-fresh organic items for delivery.</p>
      
      <h3>Order Summary:</h3>
      <ul>${itemsList}</ul>
      <p><strong>Total Amount: ₹${total.toFixed(2)}</strong></p>
      
      <p><strong>Delivery Address:</strong><br>${escapeHtml(customerInfo.houseName)}, ${escapeHtml(customerInfo.address)}, ${escapeHtml(customerInfo.pincode)}</p>
      <p><strong>Payment:</strong> ${order.paymentMethod === 'Demo' ? 'Simulated demo payment (no money charged)' : order.paymentMethod === 'Razorpay' ? 'Paid online' : 'Cash on delivery'}</p>
      
      <p>We'll notify you once your order is out for delivery.</p>
      <br>
      <p>Stay Healthy,<br>The Pure Harvest Team</p>
    `;

    // 1. Send Email (if configured)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        await this.transporter.sendMail({
          from: `"Rajeswari's Pure Harvest" <${process.env.EMAIL_USER}>`,
          to: customerInfo.email,
          subject: 'Your Organic Order Ref: ' + order._id.toString().slice(-6).toUpperCase(),
          html: emailContent,
        });
        console.log(`✅ Email sent to ${customerInfo.email}`);
      } catch (error) {
        console.error('❌ Email failed:', error.message);
      }
    } else {
      console.log('ℹ️ Email notification skipped (not configured in .env)');
      console.log('--- EMAIL SIMULATION ---');
      console.log(`To: ${customerInfo.email}`);
      console.log(`Subject: Order Confirmation`);
      console.log(emailContent.replace(/<[^>]*>/g, ''));
      console.log('------------------------');
    }

    // 2. Simulate SMS Notification
    console.log(`SMS simulation for ${customerInfo.phone}: order ${order._id} total ₹${total.toFixed(2)}.`);
  }
}

module.exports = new NotificationService();

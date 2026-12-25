const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      price: String,
      quantity: Number,
      image: String,
    }
  ],
  total: Number,
  customerInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    houseName: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String, required: true },
    phone: { type: String, required: true },
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered'],
    default: 'Pending'
  },
  paymentMethod: { type: String, enum: ['COD', 'Razorpay', 'Demo'], default: 'COD' },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Pay on delivery'],
    default: 'Pay on delivery'
  },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Order', orderSchema);

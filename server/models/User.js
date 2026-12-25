const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
  addresses: [
    {
      houseName: String,
      street: String,
      pincode: String,
      isDefault: { type: Boolean, default: false }
    }
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);

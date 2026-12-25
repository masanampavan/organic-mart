const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const productSchema = new mongoose.Schema({
  name: String,
  price: String,
  category: String,
  image: String,
  weight: String
});

const Product = mongoose.model('Product', productSchema);

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/organic-mart');
  const products = await Product.find();
  console.log(JSON.stringify(products, null, 2));
  process.exit();
}

check();

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const products = [
  { 
    name: 'Organic Pearl Millet', 
    price: '₹12.99', 
    originalPrice: '₹15.00',
    category: 'Millets', 
    image: '🌾', 
    rating: 4.8, 
    tags: ['Best Seller', 'Gluten Free'],
    benefits: ['High Protein', 'Rich in Fiber', 'Good for Diabetes'],
    weight: '1kg',
    reviews: [
      { user: 'Rahul S.', rating: 5, comment: 'Best quality pearl millet I have ever bought. Very clean and fresh.' },
      { user: 'Sita M.', rating: 4, comment: 'Great taste, but packaging could be better.' }
    ]
  },
  { 
    name: 'Heirloom Turmeric Powder', 
    price: '₹8.50', 
    originalPrice: '₹10.00',
    category: 'Spices', 
    image: '🧪', 
    rating: 4.9, 
    tags: ['Organic', 'Immunity'],
    benefits: ['Anti-inflammatory', 'Antioxidant Rich', 'Traditional Variety'],
    weight: '250g',
    reviews: [
      { user: 'Anita G.', rating: 5, comment: 'The color and aroma are amazing. Definitely heirloom quality.' }
    ]
  },
  { 
    name: 'Wild Forest Honey', 
    price: '₹18.00', 
    originalPrice: '₹22.00',
    category: 'Honey', 
    image: '🍯', 
    rating: 5.0, 
    tags: ['Pure', 'Medicinal'],
    benefits: ['Natural Sweetener', 'Soothes Throat', 'Unprocessed'],
    weight: '500g',
    reviews: [
      { user: 'David W.', rating: 5, comment: 'This is real honey. Love the wild floral taste.' },
      { user: 'Priya K.', rating: 5, comment: 'Helping me with my morning detox. High quality!' }
    ]
  },
  { 
    name: 'Green Gram (Moong Dal)', 
    price: '₹9.99', 
    originalPrice: '₹12.00',
    category: 'Pulses', 
    image: '🟢', 
    rating: 4.7, 
    tags: ['Protein Rich', 'Easy to Digest'],
    benefits: ['High in Nutrients', 'Weight Loss Friendly', 'Heart Healthy'],
    weight: '1kg',
    reviews: [
      { user: 'Vikram R.', rating: 4, comment: 'Good quality grains. Cooks evenly.' }
    ]
  },
  { 
    name: 'Black Gram (Urad Dal)', 
    price: '₹10.50', 
    originalPrice: '₹13.00',
    category: 'Pulses', 
    image: '⚫', 
    rating: 4.6, 
    tags: ['Energy Boost', 'Fiber Rich'],
    benefits: ['Improves Digestion', 'Good for Skin', 'Bone Health'],
    weight: '1kg',
    reviews: []
  },
  { 
    name: 'Premium Kidney Beans', 
    price: '₹11.00', 
    originalPrice: '₹14.00',
    category: 'Pulses', 
    image: '🍫', 
    rating: 4.8, 
    tags: ['Iron Rich', 'Vegan Protein'],
    benefits: ['Controls Blood Sugar', 'Protective against Cancer', 'Brain Support'],
    weight: '1kg',
    reviews: []
  },
  { 
    name: 'Organic Flaxseeds', 
    price: '₹7.99', 
    originalPrice: '₹10.00',
    category: 'Seeds', 
    image: '✨', 
    rating: 4.9, 
    tags: ['Omega-3', 'Superfood'],
    benefits: ['Hormonal Balance', 'Shiny hair', 'Lowers Cholesterol'],
    weight: '250g',
    reviews: [
      { user: 'Sneha J.', rating: 5, comment: 'Very clean seeds. Great for my smoothies.' }
    ]
  },
  { 
    name: 'Chia Seeds', 
    price: '₹14.99', 
    originalPrice: '₹18.00',
    category: 'Seeds', 
    image: '⚪', 
    rating: 4.8, 
    tags: ['Keto Friendly', 'Antioxidants'],
    benefits: ['Hydration Support', 'Strong Bones', 'Muscle Recovery'],
    weight: '250g',
    reviews: []
  },
  { 
    name: 'Pumpkin Seeds', 
    price: '₹13.50', 
    originalPrice: '₹16.00',
    category: 'Seeds', 
    image: '🎃', 
    rating: 4.7, 
    tags: ['Zinc Rich', 'Sleep Quality'],
    benefits: ['Prostate Health', 'Immune Support', 'Rich in Magnesium'],
    weight: '200g',
    reviews: []
  },
  { 
    name: 'Sunflower Seeds', 
    price: '₹12.00', 
    originalPrice: '₹15.00',
    category: 'Seeds', 
    image: '🌻', 
    rating: 4.6, 
    tags: ['Vitamin E', 'Skin Health'],
    benefits: ['Reduces Inflammation', 'Boosts Energy', 'Thyroid Support'],
    weight: '200g',
    reviews: []
  },
  { 
    name: 'Natural Forest Broom Sticks', 
    price: '₹5.00', 
    originalPrice: '₹7.00',
    category: 'Forest Products', 
    image: '🧹', 
    rating: 4.5, 
    tags: ['Handmade', 'Eco-friendly'],
    benefits: ['Long Lasting', 'Efficient Cleaning', 'Non-plastic'],
    weight: '300g',
    reviews: []
  }
];

const seedDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/organic-mart');
    console.log('Connected to MongoDB for Deep Clean Seeding...');
    
    await Product.deleteMany({});
    await mongoose.connection.db.collection('orders').deleteMany({});
    await mongoose.connection.db.collection('users').deleteMany({});
    
    console.log('Cleaned products, orders, and users.');
    
    await Product.insertMany(products);
    console.log('Successfully seeded products!');
    
    await mongoose.connection.close();
  } catch (err) {
    console.error('Seed Error:', err);
  }
};

seedDB();

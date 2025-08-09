const express = require('express');
const router = express.Router();
const { db } = require('../models/database');

// View cart
router.get('/', (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.render('cart', { cart, total });
});

// Add to cart
router.post('/add', (req, res) => {
  const { productId, quantity = 1 } = req.body;
  
  db.get("SELECT * FROM products WHERE id = ?", [productId], (err, product) => {
    if (err || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (!req.session.cart) {
      req.session.cart = [];
    }
    
    const existingItem = req.session.cart.find(item => item.id === parseInt(productId));
    
    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      req.session.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: parseInt(quantity)
      });
    }
    
    res.redirect('/cart');
  });
});

// Update cart quantity
router.post('/update', (req, res) => {
  const { productId, quantity } = req.body;
  
  if (req.session.cart) {
    const item = req.session.cart.find(item => item.id === parseInt(productId));
    if (item) {
      if (parseInt(quantity) <= 0) {
        req.session.cart = req.session.cart.filter(item => item.id !== parseInt(productId));
      } else {
        item.quantity = parseInt(quantity);
      }
    }
  }
  
  res.redirect('/cart');
});

// Remove from cart
router.post('/remove', (req, res) => {
  const { productId } = req.body;
  
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(item => item.id !== parseInt(productId));
  }
  
  res.redirect('/cart');
});

// Clear cart
router.post('/clear', (req, res) => {
  req.session.cart = [];
  res.redirect('/cart');
});

module.exports = router;
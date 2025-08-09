const express = require('express');
const router = express.Router();
const { db } = require('../models/database');

// Home page - show all products
router.get('/', (req, res) => {
  db.all("SELECT * FROM products", (err, products) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error loading products');
    }
    res.render('index', { products });
  });
});

// Product detail page
router.get('/product/:id', (req, res) => {
  const productId = req.params.id;
  db.get("SELECT * FROM products WHERE id = ?", [productId], (err, product) => {
    if (err || !product) {
      return res.status(404).send('Product not found');
    }
    res.render('product', { product });
  });
});

// Search products
router.get('/search', (req, res) => {
  const query = req.query.q || '';
  const category = req.query.category || '';
  
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];
  
  if (query) {
    sql += " AND (name LIKE ? OR description LIKE ?)";
    params.push(`%${query}%`, `%${query}%`);
  }
  
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  
  db.all(sql, params, (err, products) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error searching products');
    }
    res.render('index', { products, query, category });
  });
});

module.exports = router;
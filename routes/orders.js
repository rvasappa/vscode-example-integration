const express = require('express');
const router = express.Router();
const { db } = require('../models/database');

// Middleware to check if user is logged in
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  next();
};

// Checkout page
router.get('/checkout', requireAuth, (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  if (cart.length === 0) {
    return res.redirect('/cart');
  }
  
  res.render('checkout', { cart, total });
});

// Place order
router.post('/place-order', requireAuth, (req, res) => {
  const { shipping_address } = req.body;
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  if (cart.length === 0) {
    return res.redirect('/cart');
  }
  
  db.run(
    "INSERT INTO orders (user_id, total, shipping_address) VALUES (?, ?, ?)",
    [req.session.user.id, total, shipping_address],
    function(err) {
      if (err) {
        console.error(err);
        return res.status(500).send('Error placing order');
      }
      
      const orderId = this.lastID;
      
      // Insert order items
      const stmt = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
      cart.forEach(item => {
        stmt.run(orderId, item.id, item.quantity, item.price);
      });
      stmt.finalize();
      
      // Clear cart
      req.session.cart = [];
      
      res.redirect(`/orders/confirmation/${orderId}`);
    }
  );
});

// Order confirmation
router.get('/confirmation/:id', requireAuth, (req, res) => {
  const orderId = req.params.id;
  
  db.get(
    "SELECT * FROM orders WHERE id = ? AND user_id = ?",
    [orderId, req.session.user.id],
    (err, order) => {
      if (err || !order) {
        return res.status(404).send('Order not found');
      }
      
      db.all(
        `SELECT oi.*, p.name, p.image_url 
         FROM order_items oi 
         JOIN products p ON oi.product_id = p.id 
         WHERE oi.order_id = ?`,
        [orderId],
        (err, items) => {
          if (err) {
            console.error(err);
            return res.status(500).send('Error loading order details');
          }
          
          res.render('order-confirmation', { order, items });
        }
      );
    }
  );
});

// My orders
router.get('/my-orders', requireAuth, (req, res) => {
  db.all(
    "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
    [req.session.user.id],
    (err, orders) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error loading orders');
      }
      
      res.render('my-orders', { orders });
    }
  );
});

module.exports = router;
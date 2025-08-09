const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { db } = require('../models/database');

// Login page
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// Login process
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (err || !user) {
      return res.render('login', { error: 'Invalid email or password' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.render('login', { error: 'Invalid email or password' });
    }
    
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email
    };
    
    res.redirect('/');
  });
});

// Register page
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// Register process
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.render('register', { error: 'Username or email already exists' });
          }
          return res.render('register', { error: 'Registration failed' });
        }
        
        req.session.user = {
          id: this.lastID,
          username,
          email
        };
        
        res.redirect('/');
      }
    );
  } catch (error) {
    res.render('register', { error: 'Registration failed' });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
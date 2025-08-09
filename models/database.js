const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '../database.sqlite'));

const initialize = () => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT,
    image_url TEXT,
    stock INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Orders table
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    shipping_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // Order items table
  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  )`);

  // Seed sample products
  seedProducts();
};

const seedProducts = () => {
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row.count === 0) {
      const products = [
        { name: 'Laptop', description: 'High-performance laptop with 16GB RAM', price: 999.99, category: 'Electronics', image_url: 'https://via.placeholder.com/300x200?text=Laptop', stock: 10 },
        { name: 'Smartphone', description: 'Latest smartphone with 5G support', price: 699.99, category: 'Electronics', image_url: 'https://via.placeholder.com/300x200?text=Smartphone', stock: 25 },
        { name: 'Headphones', description: 'Wireless noise-cancelling headphones', price: 199.99, category: 'Electronics', image_url: 'https://via.placeholder.com/300x200?text=Headphones', stock: 50 },
        { name: 'Coffee Maker', description: 'Automatic coffee maker with timer', price: 79.99, category: 'Home', image_url: 'https://via.placeholder.com/300x200?text=Coffee+Maker', stock: 15 },
        { name: 'Desk Chair', description: 'Ergonomic office chair with lumbar support', price: 299.99, category: 'Furniture', image_url: 'https://via.placeholder.com/300x200?text=Desk+Chair', stock: 8 },
        { name: 'Book Collection', description: 'Best-selling fiction book collection', price: 49.99, category: 'Books', image_url: 'https://via.placeholder.com/300x200?text=Books', stock: 100 },
        { name: 'Running Shoes', description: 'Professional running shoes', price: 129.99, category: 'Sports', image_url: 'https://via.placeholder.com/300x200?text=Running+Shoes', stock: 30 },
        { name: 'Backpack', description: 'Water-resistant travel backpack', price: 59.99, category: 'Travel', image_url: 'https://via.placeholder.com/300x200?text=Backpack', stock: 20 },
        { name: 'Watch', description: 'Smart watch with fitness tracking', price: 249.99, category: 'Electronics', image_url: 'https://via.placeholder.com/300x200?text=Smart+Watch', stock: 12 },
        { name: 'Camera', description: 'Digital camera with 4K video', price: 899.99, category: 'Electronics', image_url: 'https://via.placeholder.com/300x200?text=Camera', stock: 5 }
      ];

      const stmt = db.prepare("INSERT INTO products (name, description, price, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)");
      products.forEach(product => {
        stmt.run(product.name, product.description, product.price, product.category, product.image_url, product.stock);
      });
      stmt.finalize();
      console.log('Sample products added to database');
    }
  });
};

module.exports = { db, initialize };
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "wowcart_ems"
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category FROM products p
       JOIN categories c ON p.category_id = c.id ORDER BY p.id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create product (Reseller/Admin)
app.post("/api/products", async (req, res) => {
  try {
    const { reseller_id, category_id, name, description, price, stock, image_url } = req.body;
    const [result] = await pool.query(
      `INSERT INTO products (reseller_id, category_id, name, description, price, stock, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [reseller_id, category_id, name, description, price, stock, image_url]
    );
    res.status(201).json({ id: result.insertId, message: "Product created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Place order (Customer)
app.post("/api/orders", async (req, res) => {
  try {
    const { customer_id, total_amount } = req.body;
    const [result] = await pool.query(
      `INSERT INTO orders (customer_id, total_amount, status) VALUES (?, ?, 'Processing')`,
      [customer_id, total_amount]
    );
    res.status(201).json({ id: result.insertId, status: "Processing" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order status (Reseller/Admin)
app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query(`UPDATE orders SET status = ? WHERE id = ?`, [status, req.params.id]);
    res.json({ message: "Order status updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`WoWcart API running on http://localhost:${PORT}`));
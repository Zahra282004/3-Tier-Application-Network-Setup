const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection using Docker Container Name as host
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'db-container', 
    database: process.env.DB_NAME || 'testdb',
    password: process.env.DB_PASSWORD || 'secret123',
    port: 5432,
});

// Get items endpoint
app.get('/api/items', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM items ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database connection failed' });
    }
});

// Add item endpoint
app.post('/api/items', async (req, res) => {
    const { name } = req.body;
    try {
        const result = await pool.query('INSERT INTO items (name) VALUES ($1) RETURNING *', [name]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to insert item' });
    }
});

app.listen(5000, () => console.log('Backend API running on port 5000'));

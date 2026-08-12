const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'automated_real_estate'
});

db.connect((err) => {
  if (err) {
    console.log('Database connection failed');
    console.log(err);
  } else {
    console.log('MySQL Connected');
  }
});

// Save lead
app.post('/api/leads', (req, res) => {

  const { full_name, email, phone, property_type } = req.body;

  const sql = `
    INSERT INTO leads(full_name, email, phone, property_type)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [full_name, email, phone, property_type],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        success: true,
        message: 'Lead saved successfully'
      });
    }
  );
});

// Get all leads
app.get('/api/leads', (req, res) => {

  db.query(
    'SELECT * FROM leads ORDER BY created_at DESC',
    (err, results) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(results);
    }
  );
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});
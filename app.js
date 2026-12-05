import express from "express"; // Import Express to build the HTTP API
import { pool } from "./db.js"; // Import our PostgreSQL connection pool

const app = express(); // Create the Express application
app.use(express.json()); // Allow Express to read JSON sent in request bodies

// POST /users -> Register a new user
app.post("/users", async (req, res) => {
  const { name, email } = req.body; // Extract 'name' and 'email' from the JSON body

  // Reject incomplete requests with 400 Bad Request
  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  try {
    // Insert into real PostgreSQL and return the saved row (excluding password if any)
    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email",
      [name, email]
    );

    // Return 201 Created along with the saved user object
    return res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    // '23505' is PostgreSQL's error code for a duplicate UNIQUE value
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email already exists" });
    }

    // Any other unexpected database/server error
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default app; // Export 'app' so our integration test can import it directly
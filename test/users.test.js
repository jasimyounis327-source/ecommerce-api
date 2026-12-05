import test, { before, after } from "node:test"; // Node's built-in test runner & setup/teardown hooks
import assert from "node:assert/strict"; // Built-in assertions to check expected results
import request from "supertest"; // Sends HTTP requests (like POST /users) to our Express app
import app from "../app.js"; // Our Express application
import { pool, initDb } from "../db.js"; // Real PostgreSQL connection pool

const testEmail = "integration.test.user@example.com"; // Dedicated email so we can clean it up reliably

// Runs once before tests start
before(async () => {
  await initDb(); // Ensure the 'users' table exists in PostgreSQL
  await pool.query("DELETE FROM users WHERE email = $1", [testEmail]); // Clean any leftover row from a previous run
});

// Runs once after all tests finish
after(async () => {
  await pool.query("DELETE FROM users WHERE email = $1", [testEmail]); // Remove test user from PostgreSQL
  await pool.end(); // Close database connections so Node exits cleanly
});

test("POST /users registers a user, stores it in PostgreSQL, and cleans up", async () => {
  // 1. Send POST /users request with valid user data
  const response = await request(app)
    .post("/users")
    .send({
      name: "Test User",
      email: testEmail,
    });

  // 2. Verify HTTP status and response payload
  assert.equal(response.status, 201);
  assert.ok(response.body.user);
  assert.equal(response.body.user.name, "Test User");
  assert.equal(response.body.user.email, testEmail);
  assert.ok(response.body.user.id);

  // 3. Query PostgreSQL directly to verify the user was actually saved in the database
  const dbResult = await pool.query(
    "SELECT id, name, email FROM users WHERE email = $1",
    [testEmail]
  );

  assert.equal(dbResult.rows.length, 1);
  assert.equal(dbResult.rows[0].name, "Test User");
  assert.equal(dbResult.rows[0].email, testEmail);
});
import app from "./app.js"; // Import the Express app
import { initDb } from "./db.js"; // Import table initialization function

const PORT = process.env.PORT || 3000; // Use PORT from environment or default to 3000

await initDb(); // Make sure the 'users' table exists before accepting traffic

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
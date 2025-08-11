const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:3000", // Allow your React frontend
  methods: "GET,POST",
  allowedHeaders: "Content-Type"
}));
app.use(express.json());

// In-memory URL storage
let urlObjects = [];

// Function to generate short codes
function generateShortCode(length = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// API to create short URL
app.post("/api/create", (req, res) => {
  const { longUrl } = req.body;

  if (!longUrl) {
    return res.status(400).json({ error: "Please provide a longUrl" });
  }

  const shortCode = generateShortCode();
  const shortUrl = `http://localhost:${PORT}/${shortCode}`;

  const urlObj = { shortCode, shortUrl, longUrl };
  urlObjects.push(urlObj);

  res.json(urlObj);
});

// Redirect short URL to original
app.get("/:code", (req, res) => {
  const code = req.params.code;
  const found = urlObjects.find(u => u.shortCode === code);

  if (found) {
    return res.redirect(found.longUrl);
  } else {
    return res.status(404).json({ error: "URL not found" });
  }
});

// List all URLs
app.get("/api/list", (req, res) => {
  res.json(urlObjects);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

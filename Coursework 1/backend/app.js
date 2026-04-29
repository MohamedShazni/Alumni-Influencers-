const express = require("express");
const dotenv = require("dotenv");
require("dotenv").config();
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const path = require("path");

// Initialize app
const app = express();

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(cors());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use("/api/", limiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Swagger API Documentation setup
const swaggerDocument = YAML.load("./swagger.yaml");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Base route for testing
app.get("/", (req, res) => {
  res.send("Alumni Influencers Web API is running...");
});

// Route files will be mounted here
app.use("/auth", require("./routes/auth"));
app.use("/profile", require("./routes/profile"));
app.use("/bid", require("./routes/bid"));
app.use("/featured-alumni", require("./routes/featured-alumni"));
app.use("/stats", require("./routes/stats"));
app.use("/analytics", require("./routes/analytics"));

// Central Error Handling Middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    console.error(`Malformed JSON: ${err.message}`);
    return res.status(400).json({
      success: false,
      error: `Invalid JSON: ${err.message}`,
      tip: "Ensure your JSON string literals (like 'bio') do NOT contain raw newline characters. Use '\\n' instead.",
      example: {
        bio: "This is a bio with a\\nnewline.",
        linkedInUrl: "https://linkedin.com/in/test"
      }
    });
  }
  
  console.error(`Unexpected Error: ${err.stack}`);
  res.status(500).json({ success: false, error: "Internal Server Error" });
});

module.exports = app;

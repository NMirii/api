require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger.json");
const connectDB = require("./src/config/db");
const { passport } = require("./src/config/passport");

const app = express();

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// DB connect promise — runs once per cold start
const dbReady = connectDB()
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("DB connection error:", err);
    throw err;
  });

// Wait for DB before handling any request
app.use(async (req, res, next) => {
  try {
    await dbReady;
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Austin Animal Center Outcomes API",
    documentation: "/docs",
    endpoints: {
      auth: "/auth/register, /auth/login, /auth/google",
      animals: "/animals (GET/POST/PUT/DELETE)",
    },
  });
});

// Routes
app.use("/auth", require("./src/routes/auth.routes"));
app.use("/animals", require("./src/routes/animals.routes"));

// Swagger docs
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Local development server
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  dbReady.then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log(`Swagger docs: http://localhost:${PORT}/docs`);
    });
  });
}

module.exports = app;

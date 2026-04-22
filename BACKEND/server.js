const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db"); // Your DB connection
const apiRoutes = require("./routes/api"); // Your unified routes
const errorHandler = require("./middleware/errorHandlers"); // Your error handler
const helmet = require("helmet");
dotenv.config();

// 2. Connect to Database

connectDB();

// 3. Initialize Express App
const app = express();
app.use(helmet());

// 4. Middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Body Parser: Allows backend to read JSON data from req.body
app.use(express.json());

app.use("/api", apiRoutes);

// Health Check Route (To test if server is on)
app.get("/", (req, res) => {
  res.send("✅ Fitness tracker API is running...");
});

// 6. Error Handling
// Catch 404 (Route Not Found) - If user types a wrong URL
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// Global Error Handler (Must be the last middleware)
app.use(errorHandler);

// 7. Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${
      process.env.NODE_ENV || "development"
    } mode on port ${PORT}`,
  );
});

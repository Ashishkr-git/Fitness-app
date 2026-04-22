const errorHandler = (err, req, res, next) => {
  // If the status code is strictly 200 but an error was thrown, default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Minimalist Log for your backend terminal
  console.error(`[ERROR] ${req.method} ${req.originalUrl} : ${err.message}`);

  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
    // Hide the sensitive stack trace from users if deployed to production
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = errorHandler;

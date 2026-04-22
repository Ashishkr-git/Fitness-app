// utils/generateToken.js
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  // Signs a token with the user's ID, using a secret key, expiring in 30 days
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

module.exports = generateToken;

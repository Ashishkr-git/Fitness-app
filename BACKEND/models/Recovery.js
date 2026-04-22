// models/Recovery.js
const mongoose = require("mongoose");

const recoverySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, default: Date.now },
  sleepHours: { type: Number, required: true },
  muscleSoreness: { type: Number, min: 1, max: 10 }, // 1 = None, 10 = Severe
  restDaysTaken: { type: Number, default: 0 },
  proteinIntakeGrams: { type: Number },
  recoveryScore: { type: Number },
  caloriesConsumed: {
    type: Number,
    required: true,
    default: 0,
  }, // Calculated percentage
  waterIntake: { type: Number, required: true },
});

module.exports = mongoose.model("Recovery", recoverySchema);

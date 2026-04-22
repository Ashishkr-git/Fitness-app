// models/Workout.js
const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, default: Date.now },
  splitType: {
    type: String,
    enum: ["Push", "Pull", "Legs", "Upper", "Lower", "Rest"],
    required: true,
  },
  intensity: { type: Number, min: 1, max: 10 }, // RPE (Rate of Perceived Exertion)
  durationMinutes: { type: Number },
  notes: { type: String },
});

module.exports = mongoose.model("Workout", workoutSchema);

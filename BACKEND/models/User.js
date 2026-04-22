const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  profile: {
    height: Number,
    weight: Number,
    age: Number,
    goal: String,
    activityLevel: String,
  },

  generatedPlan: {
    dailyCalories: Number,
    proteinTarget: Number,
    workoutSplit: String,
    dietFocus: String,
    aiDetailedPlan: String,
  },

  // --- THE CRITICAL FIX: Explicitly define the tasks array ---
  tasks: [
    {
      text: String,
      completed: { type: Boolean, default: false },
    },
  ],

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", userSchema);

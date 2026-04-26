const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const aiService = require("../utils/aiService");

// --- HELPER FUNCTIONS ---

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Extracted Macro Math
const calculateMacros = ({ height, weight, age, goal, activityLevel }) => {
  let maintenanceCalories = 10 * weight + 6.25 * height - 5 * age + 5;

  if (activityLevel === "active") maintenanceCalories *= 1.55;
  else if (activityLevel === "light") maintenanceCalories *= 1.375;
  else maintenanceCalories *= 1.2;

  let targetCalories = Math.round(maintenanceCalories);
  let workoutSplit = "Full Body 3x/week";
  let proteinTarget = Math.round(weight * 1.6);
  let dietFocus = "Balanced Macro Diet";

  if (goal === "lose_weight") {
    targetCalories -= 500;
    workoutSplit = "Upper / Lower / Cardio Split";
    dietFocus = "High Protein, Low Calorie Density";
  } else if (goal === "build_muscle") {
    targetCalories += 300;
    workoutSplit = "Push / Pull / Legs (6 days)";
    proteinTarget = Math.round(weight * 2.2);
    dietFocus = "High Carb, High Protein Surplus";
  }

  return { targetCalories, proteinTarget, workoutSplit, dietFocus };
};

// Extracted AI Generation + Fallback
const fetchAiPlanWithFallback = async (profileData) => {
  try {
    return await aiService.generateFitnessPlan(profileData);
  } catch (error) {
    console.error("Gemini API Error - Using offline fallback template.");
    const safeGoal = (profileData.goal || "maintain").replace("_", " ");

    return `
### 🏋️ Standard Protocol (Offline Mode)
*Google AI servers are currently experiencing high traffic. Here is a baseline ${safeGoal} protocol:*

* **Compound Lift 1:** 4 sets of 8-10 reps (e.g., Squat or Leg Press)
* **Compound Lift 2:** 3 sets of 10-12 reps (e.g., Bench Press or Dumbbell Press)
* **Accessory 1:** 3 sets of 15 reps (e.g., Lat Pulldowns)
* **Core:** 3 sets to failure (Planks or Crunches)

### 🥗 Baseline Nutrition
* **Breakfast:** High-protein oatmeal with berries and 1 scoop of whey.
* **Lunch:** Lean protein source (chicken/tofu), complex carbs (brown rice), and a large serving of greens.
* **Dinner:** Fish or lean beef, roasted sweet potatoes, and steamed broccoli.
* **Snack:** Greek yogurt with almonds.
    `;
  }
};

// --- CONTROLLERS ---

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, height, weight, age, goal, activityLevel } =
      req.body;

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Use Helper for Math
    const { targetCalories, proteinTarget, workoutSplit, dietFocus } =
      calculateMacros({ height, weight, age, goal, activityLevel });

    // Use Helper for AI Plan
    const aiPlan = await fetchAiPlanWithFallback({
      name,
      height,
      weight,
      age,
      goal,
      activityLevel,
    });

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profile: { height, weight, age, goal, activityLevel },
      generatedPlan: {
        dailyCalories: targetCalories,
        proteinTarget,
        workoutSplit,
        dietFocus,
        aiDetailedPlan: aiPlan,
      },
    });

    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profile: user.profile, // <-- ADDED: Profile data is now sent to frontend
      generatedPlan: user.generatedPlan,
      tasks: user.tasks,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        profile: user.profile, // <-- ADDED: Profile data is now sent to frontend
        generatedPlan: user.generatedPlan,
        tasks: user.tasks,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    next(error);
  }
};

const regenerateAIPlan = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 1. Fetch latest recovery data for the "Smart" plan
    const Recovery = require("../models/Recovery");
    const latestLog = await Recovery.findOne({ userId: user._id }).sort({
      date: -1,
    });

    // 2. Prepare the full dataset (Same as what the bot uses)
    const dataForAI = {
      name: user.name || "Athlete",
      goal: user.profile?.goal || "maintenance",
      readiness: latestLog?.recoveryScore || 85,
      sleep: latestLog?.sleepHours || 7,
      tasks: user.tasks || [],
      userNotes: "Periodic routine regeneration", // Tells AI this is a refresh
    };

    const aiPlan = await aiService.generateDailySchedule(dataForAI);

    // 4. Save and Return
    if (!user.generatedPlan) user.generatedPlan = {};
    user.generatedPlan.aiDetailedPlan = aiPlan;

    await user.save();
    res.status(200).json({ aiDetailedPlan: aiPlan });
  } catch (error) {
    console.error("Regeneration Error:", error);
    next(error);
  }
};

const syncTasks = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      // Throw the error so the catch block grabs it
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }

    user.tasks = req.body.tasks;
    user.markModified("tasks");
    await user.save();

    res.status(200).json(user.tasks);
  } catch (error) {
    // Let the global error handler take over!
    next(error);
  }
};

const handleBotInteraction = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }

    const { message } = req.body;
    const msgLower = message.toLowerCase();

    // 1. IF USER WANTS A PLAN (Checks if they typed "plan my day")
    if (msgLower.includes("plan my day")) {
      const Recovery = require("../models/Recovery");
      const latestLog = await Recovery.findOne({ userId: user._id }).sort({
        date: -1,
      });

      const scheduleData = {
        name: user.name.split(" ")[0],
        goal: user.profile?.goal || "maintenance",
        readiness: latestLog?.recoveryScore || 85,
        sleep: latestLog?.sleepHours || 7,
        tasks: user.tasks || [],
        userNotes: message,
      };

      const dailySchedule = await aiService.generateDailySchedule(scheduleData);

      if (!user.generatedPlan) user.generatedPlan = {};
      user.generatedPlan.aiDetailedPlan = dailySchedule;
      await user.save();

      return res.status(200).json({ reply: dailySchedule, isPlanner: true });
    }

    // 2. IF USER JUST WANTS TO CHAT (e.g., "Hi")
    else {
      const chatReply = await aiService.generateNormalChat(message);
      return res.status(200).json({ reply: chatReply, isPlanner: false });
    }
  } catch (error) {
    // Let the global error handler take over!
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  regenerateAIPlan,
  syncTasks,
  handleBotInteraction,
};

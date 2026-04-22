const Recovery = require("../models/Recovery");

exports.calculateDailyRecovery = async (req, res, next) => {
  try {
    // 1. ADD DEFAULT FALLBACKS (= 0) so undefined data doesn't crash the database
    const {
      userId,
      sleepHours = 0,
      muscleSoreness = 1,
      restDaysTaken = 0,
      proteinIntakeGrams = 0,
      caloriesConsumed = 0,
      waterIntake = 0,
    } = req.body;

    // Calculate score based on metrics
    let score = 100;
    if (sleepHours < 7) score -= (7 - sleepHours) * 10;
    score -= muscleSoreness * 3;
    if (restDaysTaken >= 1) score += 15;
    if (proteinIntakeGrams > 120) score += 5;

    // Make the new hydration metric actually impact the score!
    if (waterIntake >= 3.5) score += 5;
    if (waterIntake < 2.0) score -= 10;

    const finalScore = Math.max(0, Math.min(100, score));

    const newRecoveryLog = new Recovery({
      userId,
      sleepHours,
      muscleSoreness,
      restDaysTaken,
      proteinIntakeGrams,
      caloriesConsumed,
      waterIntake,
      recoveryScore: finalScore,
    });

    await newRecoveryLog.save();

    res
      .status(201)
      .json({ message: "Recovery logged successfully", data: newRecoveryLog });
  } catch (error) {
    console.error("Backend Save Error:", error); // Will log the exact error to your terminal
    next(error);
  }
};

exports.getLatestRecovery = async (req, res, next) => {
  try {
    const latestLog = await Recovery.findOne({
      userId: req.params.userId,
    }).sort({ date: -1 });

    if (!latestLog) return res.status(404).json({ message: "No logs found" });

    res.status(200).json(latestLog);
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const latestLog = await Recovery.findOne({ userId }).sort({ date: -1 });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Fetch the 7-day history
    const recentLogs = await Recovery.find({
      userId: userId,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: -1 });

    const activeDays = Array(7).fill(false);
    recentLogs.forEach((log) => {
      const diffTime = Math.abs(new Date() - new Date(log.date));
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays < 7) activeDays[6 - diffDays] = true;
    });

    const currentStreak = activeDays.filter((day) => day === true).length;

    res.status(200).json({
      latestLog,
      recentLogs, // <-- 2. WE MUST SEND THIS TO THE FRONTEND!
      streak: { current: currentStreak, activeDays },
    });
  } catch (error) {
    next(error);
  }
};

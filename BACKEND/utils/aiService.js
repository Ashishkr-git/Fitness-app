// Force dotenv to load right here
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Debugging check: This will print to your backend terminal
console.log(
  "Checking API Key: ",
  process.env.GEMINI_API_KEY ? "Key Found!" : "KEY IS MISSING",
);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

exports.generateFitnessPlan = async (userProfile, maxRetries = 3) => {
  const { name, height, weight, age, goal, activityLevel } = userProfile;

  const prompt = `
    You are a professional fitness coach and nutritionist. 
    Generate a 1-day sample meal plan and a specific workout routine for ${name}.
    Stats: Age ${age}, Height ${height}cm, Weight ${weight}kg.
    Goal: ${goal.replace("_", " ")}. Activity Level: ${activityLevel}.
    
    Format the response strictly in Markdown with these sections:
    ### 🏋️ Workout Plan
    (List 3-5 specific exercises with sets/reps)
    ### 🥗 Meal Plan
    (Breakfast, Lunch, Dinner, and one Snack)
    Keep the tone professional and minimalist.
  `;

  // --- AUTOMATIC RETRY LOGIC (Exponential Backoff) ---
  let attempt = 0;
  let baseDelay = 1000; // Start by waiting 1 second on the first fail

  while (attempt < maxRetries) {
    try {
      // 1. Try to ask Gemini for the plan
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      attempt++;
      console.warn(`[AI Service] Attempt ${attempt} failed. Retrying...`);

      // 2. If we run out of tries, throw the error to trigger the offline fallback
      if (attempt >= maxRetries) {
        console.error("[AI Service] Gemini is officially unresponsive.");
        throw error;
      }

      // 3. Wait before trying again (1st fail = 1s, 2nd fail = 2s, etc.)
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};
exports.generateDailySchedule = async (data, maxRetries = 3) => {
  const { name, goal, readiness, sleep, tasks, userNotes } = data;

  const pendingTasks =
    tasks
      .filter((t) => !t.completed)
      .map((t) => `- ${t.text}`)
      .join("\n") || "No specific tasks today.";

  const prompt = `
    You are an elite executive assistant and fitness coach.
    Draft a highly optimized, hour-by-hour daily schedule for ${name}.
    
    CONTEXT:
    - Primary Goal: ${goal.replace("_", " ")}
    - Today's Readiness Score: ${readiness}%
    - Hours Slept Last Night: ${sleep}
    - User's Extra Notes/Constraints: "${userNotes || "None provided"}"
    
    ACTION ITEMS TO SCHEDULE:
    ${pendingTasks}
    
    RULES FOR STRICT FORMATTING:
    1. You MUST format the timeline as a Markdown bulleted list. 
    2. Every single line in the schedule MUST start with a bullet point (*).
    3. Use this exact format: * **[TIME]:** [Action]
    
    EXAMPLE:
    ### 📅 Daily Timeline
    * **07:00 AM:** Wake, Hydrate, & Assess Readiness
    * **08:00 AM:** Deep Work Block (Admin)
    * **12:00 PM:** Nutrition & Movement
    
    Seamlessly weave their Action Items into the timeline. Keep the tone sharp, professional, and highly actionable.
  `;

  let attempt = 0;
  let baseDelay = 1000;

  while (attempt < maxRetries) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      attempt++;
      if (attempt >= maxRetries) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, baseDelay * Math.pow(2, attempt - 1)),
      );
    }
  }
};
exports.generateNormalChat = async (message, maxRetries = 3) => {
  const prompt = `You are a professional, minimalist fitness and productivity AI assistant. The user says: "${message}". Reply concisely, naturally, and helpfully. Keep your tone sleek and professional.`;

  let attempt = 0;
  let baseDelay = 1000;

  while (attempt < maxRetries) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      attempt++;
      console.warn(`[AI Service] Chat Attempt ${attempt} failed.`);
      if (attempt >= maxRetries) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, baseDelay * Math.pow(2, attempt - 1)),
      );
    }
  }
};

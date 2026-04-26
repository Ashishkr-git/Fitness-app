import React, { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import {
  Target,
  Flame,
  RefreshCw,
  Zap,
  Activity,
  Clock,
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  ListTodo,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import PlannerBot from "./PlannerBot";
import Alert from "./Alert";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [aiPlan, setAiPlan] = useState("");
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [alert, setAlert] = useState(null);

  // --- BMI CALCULATION ---
  const heightCm = user?.profile?.height || 0;
  const weightKg = user?.profile?.weight || 0;
  const bmi = useMemo(() => {
    if (heightCm > 0 && weightKg > 0) {
      const heightM = heightCm / 100;
      return (weightKg / (heightM * heightM)).toFixed(1);
    }
    return "-";
  }, [heightCm, weightKg]);

  useEffect(() => {
    if (!user?._id) return;
    setTasks(user.tasks || []);
    setAiPlan(user.generatedPlan?.aiDetailedPlan || "");

    axios
      .get(`${import.meta.env.VITE_API_URL}/api/recovery/${user._id}/dashboard`)
      .then((res) => setData(res.data))
      .catch(() =>
        setAlert({ message: "Failed to sync recent data.", type: "error" }),
      )
      .finally(() => setLoading(false));
  }, [user]);

  const updateLocalUser = (updates) => {
    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    localStorage.setItem("user", JSON.stringify({ ...stored, ...updates }));
  };

  const handleBotScheduleGenerated = (newSchedule) => {
    setAiPlan(newSchedule);
    updateLocalUser({
      generatedPlan: { ...user.generatedPlan, aiDetailedPlan: newSchedule },
    });
    setAlert({
      message: "Dashboard Synced with AI Assistant",
      type: "success",
    });
  };

  const handleTaskAction = async (action, id = null, text = null) => {
    if (action === "add" && !text.trim()) return;

    let newTasks = [...tasks];
    if (action === "add") newTasks.push({ text, completed: false });
    if (action === "toggle")
      newTasks = newTasks.map((t) =>
        t._id === id ? { ...t, completed: !t.completed } : t,
      );
    if (action === "delete") newTasks = newTasks.filter((t) => t._id !== id);

    setTasks(newTasks);
    if (action === "add") setTaskInput("");

    try {
      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/users/${user._id}/tasks`,
        { tasks: newTasks },
      );
      setTasks(res.data);
      updateLocalUser({ tasks: res.data });
    } catch (e) {
      setAlert({ message: "Database sync failed. Retrying...", type: "error" });
    }
  };

  const handleRegeneratePlan = async () => {
    setIsRegenerating(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/users/${user._id}/regenerate-plan`,
      );
      setAiPlan(res.data.aiDetailedPlan);
      updateLocalUser({
        generatedPlan: {
          ...user.generatedPlan,
          aiDetailedPlan: res.data.aiDetailedPlan,
        },
      });
      setAlert({
        message: "AI Protocol Successfully Regenerated",
        type: "success",
      });
    } catch (e) {
      setAlert({
        message: "AI Servers Offline. Could not regenerate.",
        type: "error",
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  const { latestLog, recentLogs, score, currentStreak } = useMemo(
    () => ({
      latestLog: data?.latestLog || {},
      recentLogs: data?.recentLogs || [],
      score: data?.latestLog?.recoveryScore || 0,
      currentStreak: data?.streak?.current || 0,
    }),
    [data],
  );

  const chartData = useMemo(
    () =>
      recentLogs.length
        ? recentLogs
            .map((log) => ({
              day: new Date(log.date).toLocaleDateString("en-US", {
                weekday: "short",
              }),
              score: log.recoveryScore,
            }))
            .reverse()
        : [
            { day: "Mon", score: 65 },
            { day: "Tue", score: 78 },
            { day: "Wed", score: 85 },
            { day: "Thu", score: 72 },
            { day: "Fri", score: 88 },
            { day: "Sat", score: 92 },
            { day: "Sun", score: score || 85 },
          ],
    [recentLogs, score],
  );

  const vitals = useMemo(
    () => [
      { label: "Sleep", val: latestLog.sleepHours || 0, unit: "h", target: 8 },
      {
        label: "Protein",
        val: latestLog.proteinIntakeGrams || 0,
        unit: "g",
        target: user?.generatedPlan?.proteinTarget || 150,
      },
      {
        label: "Calories",
        val: latestLog.caloriesConsumed || 0,
        unit: "kcal",
        target: user?.generatedPlan?.dailyCalories || 2500,
      },
      {
        label: "Water",
        val: latestLog.waterIntake || 0,
        unit: "L",
        target: 3.5,
      },
    ],
    [latestLog, user],
  );

  const CustomTooltip = ({ active, payload }) =>
    active && payload?.length ? (
      <div className="p-3 text-white bg-black border border-gray-800">
        <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-1">
          {payload[0].payload.day}
        </p>
        <p className="text-xl font-black tracking-tighter">
          {payload[0].value}%
        </p>
      </div>
    ) : null;

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-xs font-bold tracking-widest text-gray-400 uppercase">
        Synchronizing...
      </div>
    );

  return (
    <div className="relative max-w-5xl px-6 pb-20 mx-auto mt-12 font-sans">
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      <header className="flex flex-col gap-4 mb-12 md:flex-row md:justify-between md:items-end">
        <div>
          <p className="flex items-center gap-2 mb-2 text-xs font-bold tracking-widest text-gray-400 uppercase">
            <Target className="w-3 h-3" />{" "}
            {user?.profile?.goal?.replace("_", " ")}
          </p>
          <h1 className="text-4xl font-black tracking-tighter text-gray-900">
            Welcome, {user?.name?.split(" ")[0]}.
          </h1>

          {/* --- NEW PROFILE STATS BAR --- */}
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="px-3 py-1.5 border border-gray-200 text-[10px] font-bold tracking-widest uppercase">
              <span className="mr-1 text-gray-400">HT:</span> {heightCm}{" "}
              <span className="text-gray-400">CM</span>
            </div>
            <div className="px-3 py-1.5 border border-gray-200 text-[10px] font-bold tracking-widest uppercase">
              <span className="mr-1 text-gray-400">WT:</span> {weightKg}{" "}
              <span className="text-gray-400">KG</span>
            </div>
            <div className="px-3 py-1.5 bg-black text-white text-[10px] font-bold tracking-widest uppercase shadow-sm">
              <span className="mr-1 text-gray-400">BMI:</span> {bmi}
            </div>
          </div>
        </div>

        <Link
          to="/log"
          className="px-8 py-3 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black shadow-md hover:bg-gray-800"
        >
          + Log Vitals
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Scores */}
        <div className="flex flex-col justify-between p-8 bg-white border border-gray-200 md:col-span-8">
          <h2 className="mb-8 text-xs font-bold tracking-widest text-gray-400 uppercase">
            Readiness Score
          </h2>
          <div className="flex items-end gap-4">
            <span className="font-black leading-none tracking-tighter text-black text-8xl">
              {score}
            </span>
            <span className="pb-2 text-2xl font-medium text-gray-300">%</span>
          </div>
          <p className="max-w-sm mt-6 text-sm font-medium text-gray-500">
            {score > 70
              ? "System is primed for high-intensity output."
              : "System fatigued. Prioritize active recovery."}
          </p>
        </div>

        <div className="flex flex-col justify-between p-8 text-white bg-black shadow-lg md:col-span-4">
          <h2 className="flex items-center gap-2 text-xs font-bold tracking-widest text-gray-400 uppercase">
            <Flame className="w-4 h-4" /> Consistency
          </h2>
          <div>
            <div className="font-black tracking-tighter text-7xl">
              {currentStreak}
            </div>
            <p className="mt-2 text-sm font-medium text-gray-400">
              Day active streak
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="p-8 bg-white border border-gray-200 md:col-span-12">
          <h2 className="flex items-center gap-2 text-xs font-bold tracking-widest text-black uppercase">
            <Activity className="w-4 h-4" /> 7-Day Trend
          </h2>
          <div className="w-full h-48 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: "bold" }}
                  dy={10}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: "#f3f4f6", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#000000"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#000000", strokeWidth: 0 }}
                  activeDot={{
                    r: 6,
                    fill: "#000000",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vitals */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:col-span-12">
          {vitals.map((stat, i) => {
            const percent =
              Math.min(Math.round((stat.val / stat.target) * 100), 100) || 0;
            return (
              <div
                key={i}
                className="flex flex-col justify-between p-6 bg-transparent border border-gray-200"
              >
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black tracking-tighter text-black">
                    {stat.val || "-"}
                    <span className="ml-1 text-sm text-gray-400">
                      {stat.unit}
                    </span>
                  </span>
                  <span className="mt-2 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                    {stat.label}
                  </span>
                </div>
                <div className="w-full mt-6">
                  <div className="flex justify-between text-[8px] font-bold tracking-widest text-gray-400 uppercase mb-2">
                    <span>Progress</span>
                    <span className={percent >= 100 ? "text-black" : ""}>
                      {percent}%
                    </span>
                  </div>
                  <div className="h-1 bg-gray-100">
                    <div
                      className="h-1 transition-all duration-1000 bg-black"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tasks */}
        <div className="p-8 mt-4 bg-white border border-gray-200 md:col-span-12">
          <h2 className="flex items-center gap-2 mb-8 text-xs font-bold tracking-widest text-black uppercase">
            <ListTodo className="w-4 h-4 text-black" /> Action Items
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTaskAction("add", null, taskInput);
            }}
            className="flex items-center gap-4 mb-6"
          >
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="ADD ACTION ITEM..."
              className="w-full pb-2 text-xs font-bold tracking-widest text-black uppercase bg-transparent border-b border-gray-200 focus:outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={!taskInput.trim()}
              className="text-gray-400 hover:text-black disabled:opacity-30"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>
          <div className="space-y-1">
            {!tasks.length ? (
              <p className="py-4 text-xs font-bold tracking-widest text-center text-gray-300 uppercase">
                No pending actions.
              </p>
            ) : (
              tasks.map((task, idx) => (
                <div
                  key={task._id || idx}
                  className="flex items-center justify-between py-3 border-b group border-gray-50 last:border-0"
                >
                  <button
                    onClick={() => handleTaskAction("toggle", task._id)}
                    className="flex items-center gap-4 text-left focus:outline-none"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-black" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-200 transition-colors group-hover:text-gray-400" />
                    )}
                    <span
                      className={`text-sm font-medium transition-colors ${task.completed ? "text-gray-400 line-through" : "text-gray-900"}`}
                    >
                      {task.text}
                    </span>
                  </button>
                  <button
                    onClick={() => handleTaskAction("delete", task._id)}
                    className="text-gray-300 transition-all opacity-0 group-hover:opacity-100 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="p-8 mt-4 bg-white border border-gray-200 md:col-span-12">
          <h2 className="flex items-center gap-2 mb-6 text-xs font-bold tracking-widest text-black uppercase">
            <Clock className="w-4 h-4 text-black" /> Recent Activity
          </h2>
          <div className="overflow-x-auto text-xs font-bold tracking-widest text-gray-400 uppercase">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-3 pr-4">Date</th>
                  <th className="px-4 py-3">Readiness</th>
                  <th className="px-4 py-3">Sleep</th>
                  <th className="px-4 py-3">Protein</th>
                  <th className="py-3 pl-4 text-right">Water</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.slice(0, 5).map((log, i) => (
                  <tr
                    key={i}
                    className="transition-colors border-b border-gray-50 last:border-0 hover:bg-gray-50/50"
                  >
                    <td className="py-4 pr-4 font-medium text-gray-900">
                      {new Date(log.date || log.createdAt).toLocaleDateString(
                        undefined,
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </td>
                    <td className="px-4 py-4 font-black text-black">
                      {log.recoveryScore}%
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-500">
                      {log.sleepHours}h
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-500">
                      {log.proteinIntakeGrams}g
                    </td>
                    <td className="py-4 pl-4 font-medium text-right text-gray-500">
                      {log.waterIntake}L
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- HIGHLY STYLED AI STRATEGY BOX --- */}
        <div className="p-8 mt-4 bg-white border border-gray-200 md:col-span-12">
          <div className="flex flex-col items-start justify-between pb-4 mb-8 border-b border-gray-100 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-widest text-black uppercase">
              <Zap className="w-5 h-5 text-black" /> AI Protocol
            </h2>
            <button
              onClick={handleRegeneratePlan}
              disabled={isRegenerating}
              className="flex items-center gap-2 mt-4 text-xs font-bold tracking-widest text-gray-400 uppercase transition-colors hover:text-black disabled:opacity-50 sm:mt-0"
            >
              <RefreshCw
                className={`w-3 h-3 ${isRegenerating ? "animate-spin" : ""}`}
              />
              {isRegenerating ? "Drafting..." : "Regenerate"}
            </button>
          </div>

          <div className="w-full">
            {aiPlan ? (
              <ReactMarkdown
                components={{
                  h3: ({ node, ...props }) => (
                    <h3
                      className="pb-2 mt-8 mb-4 text-xs font-black tracking-widest text-black uppercase border-b-2 border-black"
                      {...props}
                    />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul className="pl-0 mb-6 space-y-2 list-none" {...props} />
                  ),
                  li: ({ node, ...props }) => (
                    <li
                      className="relative py-3 pl-4 pr-3 text-sm font-medium text-gray-700 transition-colors border-l-4 border-black bg-gray-50 hover:bg-gray-100"
                      {...props}
                    />
                  ),
                  p: ({ node, ...props }) => (
                    <p
                      className="mb-4 text-sm font-medium leading-relaxed text-gray-500"
                      {...props}
                    />
                  ),
                  strong: ({ node, ...props }) => (
                    <strong className="font-black text-black" {...props} />
                  ),
                }}
              >
                {aiPlan}
              </ReactMarkdown>
            ) : (
              <p className="py-8 text-sm font-bold tracking-widest text-center text-gray-400 uppercase">
                Loading AI Strategy...
              </p>
            )}
          </div>
        </div>
      </div>

      <PlannerBot onScheduleGenerated={handleBotScheduleGenerated} />
    </div>
  );
};

export default Dashboard;

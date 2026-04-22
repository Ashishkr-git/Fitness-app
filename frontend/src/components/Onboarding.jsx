import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom"; // <-- Added useLocation
import { AuthContext } from "../context/AuthContext";
import { Activity, Target, Dumbbell, ArrowRight, Loader2 } from "lucide-react";
import ValidationError from "./ui/ValidationError";
import AlertBox from "./ui/AlertBox";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const onboardingSchema = z.object({
  goal: z.string().min(1, "REQUIRED"),
  age: z.coerce.number().min(14, "INVALID AGE (14-100)").max(100, "INVALID AGE (14-100)"),
  weight: z.coerce.number().min(30, "INVALID WEIGHT").max(300, "INVALID WEIGHT"),
  height: z.coerce.number().min(100, "INVALID HEIGHT").max(250, "INVALID HEIGHT"),
  activityLevel: z.string().min(1, "REQUIRED"),
  name: z.string().min(1, "REQUIRED"),
  email: z.string().email("INVALID EMAIL FORMAT"),
  password: z.string().min(6, "MINIMUM 6 CHARACTERS"),
});

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [serverError, setServerError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation(); // <-- Grab the location state
  const { login } = useContext(AuthContext);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { 
      goal: "", 
      activityLevel: "",
      // Pre-fill if they came from the Auth screen!
      email: location.state?.email || "",
      password: location.state?.password || ""
    }, 
  });

  const watchedActivity = watch("activityLevel");

  const handleGoalSelect = (goalId) => {
    setValue("goal", goalId);
    setStep(2);
  };

  const handleNextStep2 = async () => {
    const isStepValid = await trigger(["age", "weight", "height"]);
    if (isStepValid) setStep(3);
  };

  const simulateGeneration = async () => {
    const isStepValid = await trigger(["activityLevel"]);
    if (isStepValid) {
      setIsGenerating(true);
      setTimeout(() => {
        setIsGenerating(false);
        setStep(4);
      }, 3000);
    }
  };

  const onSubmit = async (data) => {
    try {
      setServerError(null);
      // THE FIX: Dynamic deployment URL
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/users/register`,
        data,
      );
      login(res.data);
      navigate("/");
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Account creation failed",
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-xl p-8 bg-white border border-gray-200 md:p-12">
        {!isGenerating && step < 4 && (
          <div className="flex gap-2 mb-12">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 transition-colors ${step >= i ? "bg-black" : "bg-gray-100"}`}
              ></div>
            ))}
          </div>
        )}

        {/* STEP 1: Goal */}
        {step === 1 && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
                Phase 01
              </p>
              <h2 className="text-4xl font-black tracking-tighter text-black">
                Primary Objective.
              </h2>
            </div>

            <input type="hidden" {...register("goal")} />

            <div className="space-y-4">
              {[
                {
                  id: "lose_weight",
                  title: "Lean Out / Lose Weight",
                  icon: <Activity className="w-5 h-5 text-gray-900" />,
                },
                {
                  id: "build_muscle",
                  title: "Hypertrophy / Build Muscle",
                  icon: <Dumbbell className="w-5 h-5 text-gray-900" />,
                },
                {
                  id: "maintain",
                  title: "Maintenance & Toning",
                  icon: <Target className="w-5 h-5 text-gray-900" />,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleGoalSelect(item.id)}
                  className="flex items-center w-full gap-4 p-5 text-left transition-colors border border-gray-200 hover:border-black group"
                >
                  <div className="transition-opacity opacity-50 group-hover:opacity-100">
                    {item.icon}
                  </div>
                  <span className="text-sm font-bold tracking-wide text-gray-600 transition-colors group-hover:text-black">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
            <ValidationError message={errors.goal?.message} />
          </div>
        )}

        {/* STEP 2: Metrics */}
        {step === 2 && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
                Phase 02
              </p>
              <h2 className="text-4xl font-black tracking-tighter text-black">
                Baseline Metrics.
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  {...register("age")}
                  className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.age ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.age?.message} />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  {...register("weight")}
                  className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.weight ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.weight?.message} />
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                  Height (cm)
                </label>
                <input
                  type="number"
                  {...register("height")}
                  className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.height ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.height?.message} />
              </div>
            </div>

            <button
              onClick={handleNextStep2}
              className="w-full px-8 py-4 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800"
            >
              Confirm Metrics
            </button>
          </div>
        )}

        {/* STEP 3: Activity */}
        {step === 3 && !isGenerating && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
                Phase 03
              </p>
              <h2 className="text-4xl font-black tracking-tighter text-black">
                Activity Output.
              </h2>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                Current Activity Level
              </label>
              <select
                {...register("activityLevel")}
                className={`w-full p-4 text-sm font-medium transition-colors bg-transparent border appearance-none focus:outline-none ${errors.activityLevel ? "border-red-500" : "border-gray-200 focus:border-black"}`}
              >
                <option value="" disabled>
                  Select level...
                </option>
                <option value="sedentary">
                  Sedentary (Desk job, little exercise)
                </option>
                <option value="light">Light (Exercise 1-3 days/week)</option>
                <option value="active">Active (Exercise 4-6 days/week)</option>
              </select>
              <ValidationError message={errors.activityLevel?.message} />
            </div>

            <button
              onClick={simulateGeneration}
              disabled={!watchedActivity}
              className="w-full px-8 py-4 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800 disabled:opacity-30 disabled:hover:bg-black"
            >
              Generate Protocol
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {isGenerating && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center">
            <Loader2 className="w-8 h-8 text-black animate-spin" />
            <div>
              <h2 className="text-2xl font-black tracking-tighter text-black">
                Analyzing Data.
              </h2>
              <p className="mt-2 text-xs font-bold tracking-widest text-gray-400 uppercase">
                Drafting AI Protocol...
              </p>
            </div>
          </div>
        )}

        {/* STEP 4: Auth Lock */}
        {step === 4 && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 animate-fadeIn"
          >
            <div className="mb-10">
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
                Final Phase
              </p>
              <h2 className="text-4xl font-black tracking-tighter text-black">
                Protocol Ready.
              </h2>
            </div>

            <AlertBox message={serverError} />

            <div className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="FULL NAME"
                  {...register("name")}
                  className={`w-full bg-transparent border p-4 text-xs font-bold tracking-widest uppercase focus:outline-none transition-colors placeholder:text-gray-300 ${errors.name ? "border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.name?.message} />
              </div>

              <div>
                <input
                  type="email"
                  placeholder="EMAIL ADDRESS"
                  {...register("email")}
                  className={`w-full bg-transparent border p-4 text-xs font-bold tracking-widest uppercase focus:outline-none transition-colors placeholder:text-gray-300 ${errors.email ? "border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.email?.message} />
              </div>

              <div>
                <input
                  type="password"
                  placeholder="PASSWORD"
                  {...register("password")}
                  className={`w-full bg-transparent border p-4 text-xs font-bold tracking-widest uppercase focus:outline-none transition-colors placeholder:text-gray-300 ${errors.password ? "border-red-500" : "border-gray-200 focus:border-black"}`}
                />
                <ValidationError message={errors.password?.message} />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center w-full gap-3 px-8 py-4 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800"
            >
              Unlock Protocol <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
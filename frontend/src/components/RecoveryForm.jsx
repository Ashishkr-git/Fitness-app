import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ChevronLeft } from "lucide-react";
import ValidationError from "./ui/ValidationError";
import AlertBox from "./ui/AlertBox";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const recoverySchema = z.object({
  sleepHours: z.coerce.number().min(0, "INVALID").max(24, "MAX 24 HOURS"),
  muscleSoreness: z.coerce.number().min(1, "MINIMUM 1").max(10, "MAXIMUM 10"),
  proteinIntakeGrams: z.coerce.number().min(0, "INVALID INPUT"),
  caloriesConsumed: z.coerce.number().min(0, "INVALID INPUT"),
  waterIntake: z.coerce
    .number()
    .min(0, "INVALID INPUT")
    .max(20, "MAX 20 LITERS"),
});

const RecoveryForm = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [serverError, setServerError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(recoverySchema),
  });

  if (!user)
    return (
      <div className="flex items-center justify-center min-h-screen text-xs font-bold tracking-widest text-gray-400 uppercase bg-[#fafafa]">
        Loading Profile...
      </div>
    );

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      setServerError(null);
      const payload = { ...data, userId: user._id };

      // THE FIX: Dynamic deployment URL
      await axios.post(`${import.meta.env.VITE_API_URL}/api/recovery`, payload);

      navigate("/");
    } catch (error) {
      setServerError("Failed to save data. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md p-8 bg-white border border-gray-200 md:p-12">
        <div className="mb-10">
          <Link
            to="/"
            className="text-[10px] font-bold tracking-widest text-gray-400 hover:text-black uppercase inline-flex items-center gap-1 transition-colors mb-6"
          >
            <ChevronLeft className="w-3 h-3" /> Dashboard
          </Link>
          <h2 className="text-4xl font-black tracking-tighter text-black">
            Log Vitals.
          </h2>
        </div>

        <AlertBox message={serverError} />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 animate-fadeIn"
        >
          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
              Sleep Duration (Hours)
            </label>
            <input
              type="number"
              step="0.5"
              placeholder="e.g. 7.5"
              {...register("sleepHours")}
              className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.sleepHours ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
            />
            <ValidationError message={errors.sleepHours?.message} />
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
              Muscle Soreness (1-10)
            </label>
            <input
              type="number"
              placeholder="1 = Fresh, 10 = Exhausted"
              {...register("muscleSoreness")}
              className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.muscleSoreness ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
            />
            <ValidationError message={errors.muscleSoreness?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                Protein (g)
              </label>
              <input
                type="number"
                placeholder={`${user.generatedPlan?.proteinTarget || 150}g`}
                {...register("proteinIntakeGrams")}
                className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.proteinIntakeGrams ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
              />
              <ValidationError message={errors.proteinIntakeGrams?.message} />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
                Calories
              </label>
              <input
                type="number"
                placeholder={`${user.generatedPlan?.dailyCalories || 2500}`}
                {...register("caloriesConsumed")}
                className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.caloriesConsumed ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
              />
              <ValidationError message={errors.caloriesConsumed?.message} />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-gray-500 mb-2">
              Water Intake (Liters)
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="e.g. 3.5"
              {...register("waterIntake")}
              className={`w-full bg-transparent border p-4 text-sm font-medium focus:outline-none transition-colors ${errors.waterIntake ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-black"}`}
            />
            <ValidationError message={errors.waterIntake?.message} />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-8 py-4 mt-4 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? "Processing..." : "Commit Data"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RecoveryForm;

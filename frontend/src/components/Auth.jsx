import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ArrowRight } from "lucide-react";
import ValidationError from "./ui/ValidationError";
import AlertBox from "./ui/AlertBox";

// 1. Import Zod and React Hook Form
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// 2. Define the Zod Schema (The Rules)
const authSchema = z.object({
  email: z.string().email("INVALID EMAIL FORMAT"),
  password: z.string().min(6, "MUST BE AT LEAST 6 CHARACTERS"),
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [serverError, setServerError] = useState(null);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  // 3. Initialize React Hook Form with Zod
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(authSchema),
  });

  // 4. The Clean Submit Handler
  const onSubmit = async (data) => {
    if (!isLogin) {
      navigate("/onboarding", {
        state: { email: data.email, password: data.password },
      });
      return;
    }

    try {
      setServerError(null);
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/users/login`,
        data,
      );
      login(res.data);
      navigate("/");
    } catch (error) {
      setServerError(error.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center items-center p-6 font-sans">
      <Link to="/" className="mb-8 text-xl font-bold tracking-tight text-black">
        FitRecover.
      </Link>

      <div className="w-full max-w-md p-8 bg-white border border-gray-200 md:p-12">
        <h2 className="mb-8 text-4xl font-black tracking-tighter text-black">
          {isLogin ? "Access System." : "Request Access."}
        </h2>

        <AlertBox message={serverError} />

        {/* 5. Pass handleSubmit from react-hook-form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="EMAIL ADDRESS"
              {...register("email")} // <-- Replaces onChange and value!
              className={`w-full bg-transparent border p-4 text-xs font-bold tracking-widest uppercase focus:outline-none transition-colors placeholder:text-gray-300 ${errors.email ? "border-red-500 focus:border-red-500 text-red-600" : "border-gray-200 focus:border-black text-black"}`}
            />
            <ValidationError message={errors.email?.message} />
          </div>

          <div>
            <input
              type="password"
              placeholder="PASSWORD"
              {...register("password")} // <-- Replaces onChange and value!
              className={`w-full bg-transparent border p-4 text-xs font-bold tracking-widest uppercase focus:outline-none transition-colors placeholder:text-gray-300 ${errors.password ? "border-red-500 focus:border-red-500 text-red-600" : "border-gray-200 focus:border-black text-black"}`}
            />
            <ValidationError message={errors.password?.message} />
          </div>

          <button
            type="submit"
            className="flex items-center justify-between w-full px-8 py-4 mt-4 text-xs font-bold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800"
          >
            {isLogin ? "Authenticate" : "Begin Onboarding"}{" "}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-6 mt-8 border-t border-gray-100">
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">
            {isLogin ? "No profile detected?" : "Profile already exists?"}
            <button
              onClick={() =>
                isLogin ? navigate("/onboarding") : setIsLogin(true)
              }
              className="ml-2 text-black hover:underline underline-offset-4"
            >
              {isLogin ? "Initialize" : "Authenticate"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;

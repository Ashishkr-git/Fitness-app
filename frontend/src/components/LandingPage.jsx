import React from "react";
import { Link } from "react-router-dom";
import { User, ArrowRight } from "lucide-react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#fafafa] overflow-hidden">
      {/* Minimal Navbar */}
      <nav className="flex items-center justify-between w-full px-8 py-8 mx-auto max-w-7xl">
        <div className="text-xl font-bold tracking-tight text-gray-900">
          FitRecover.
        </div>
        <Link
          to="/auth"
          className="flex items-center gap-2 text-sm font-semibold tracking-widest text-gray-500 uppercase transition-colors hover:text-black"
        >
          <span>Log In</span>
          <User className="w-4 h-4" />
        </Link>
      </nav>

      {/* Stark Hero Section */}
      <div className="grid items-center grid-cols-1 gap-16 px-8 pt-20 mx-auto max-w-7xl lg:pt-32 lg:grid-cols-2">
        <div className="space-y-8">
          <p className="text-gray-400 font-semibold tracking-[0.2em] uppercase text-xs">
            Intelligent Recovery Protocol
          </p>

          <h1 className="text-6xl lg:text-8xl font-black leading-[1.05] tracking-tighter text-gray-900">
            Train hard. <br />
            <span className="text-gray-400">Recover</span> <br />
            smarter.
          </h1>

          <p className="max-w-md text-lg font-medium leading-relaxed text-gray-500">
            The minimalist command center for your workouts, macros, and central
            nervous system recovery.
          </p>

          <div className="pt-4">
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-3 px-8 py-5 text-sm font-semibold tracking-widest text-white uppercase transition-colors bg-black hover:bg-gray-800"
            >
              Start Today <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* Minimal Wireframe Phone */}
        <div className="relative flex justify-center lg:justify-end">
          <div className="relative w-[300px] h-[600px] bg-white border border-gray-200 shadow-2xl shadow-gray-200/50 flex flex-col p-6">
            <div className="w-12 h-1 mx-auto mb-8 bg-gray-200 rounded-full"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
              Today's Status
            </p>
            <h2 className="mb-8 text-2xl font-black tracking-tighter">
              Optimal.
            </h2>
            <div className="w-full h-px mb-8 bg-gray-100"></div>
            <div className="flex-grow space-y-4">
              <div className="w-3/4 h-4 bg-gray-100"></div>
              <div className="w-1/2 h-4 bg-gray-100"></div>
              <div className="w-full h-24 mt-4 border border-gray-100 bg-gray-50"></div>
            </div>
            <div className="flex items-center justify-center w-full h-12 mt-auto text-xs font-bold tracking-widest text-white uppercase bg-black">
              Log Data
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

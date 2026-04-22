import React, { useEffect } from "react";
import { AlertCircle, X, CheckCircle2 } from "lucide-react";

const Alert = ({ message, type = "error", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000); // Auto-hide after 5s
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    error: "bg-black text-white border-red-500",
    success: "bg-black text-white border-green-500",
  };

  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-4 px-6 py-4 border-l-4 shadow-2xl transition-all animate-slideDown ${styles[type]}`}
    >
      {type === "error" ? (
        <AlertCircle className="w-5 h-5 text-red-500" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-green-500" />
      )}
      <p className="text-xs font-bold tracking-widest uppercase">{message}</p>
      <button onClick={onClose} className="ml-4 text-gray-500 hover:text-white">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Alert;

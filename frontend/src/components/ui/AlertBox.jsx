import React from "react";

const AlertBox = ({ message }) => {
  if (!message) return null;

  return (
    <div className="p-4 mb-6 border border-red-200 bg-red-50/50 text-red-600 text-[10px] font-bold tracking-widest uppercase animate-fadeIn">
      {message}
    </div>
  );
};

export default AlertBox;

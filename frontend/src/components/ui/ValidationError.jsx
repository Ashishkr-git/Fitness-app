import React from "react";

const ValidationError = ({ message }) => {
  if (!message) return null;

  return (
    <p className="text-[10px] text-red-500 font-bold tracking-widest uppercase mt-2 animate-fadeIn">
      {message}
    </p>
  );
};

export default ValidationError;

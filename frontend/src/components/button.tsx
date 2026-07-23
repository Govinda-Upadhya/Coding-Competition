import React from "react";

type ButtonProps = {
  title: string;
  onClick?: () => void;
  className?: string;
};

const Button: React.FC<ButtonProps> = ({ title, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-2 rounded-xl bg-blue-600 text-white font-medium 
      hover:bg-blue-700 active:scale-95 transition-all duration-200 
      shadow-md ${className}`}
    >
      {title}
    </button>
  );
};

export default Button;

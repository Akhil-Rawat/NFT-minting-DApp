import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = "md", 
  message = "Loading..." 
}) => {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8", 
    lg: "w-12 h-12"
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className={`${sizeClasses[size]} animate-spin relative`}>
        <div className="absolute inset-0 rounded-full border-4 border-purple-200/20"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-500 border-r-blue-500"></div>
      </div>
      {message && (
        <p className="text-gray-300 text-sm mt-2 animate-pulse">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;

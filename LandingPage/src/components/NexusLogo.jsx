import React from "react";

const NexusLogo = ({ className = "w-8 h-8", textColor = "currentColor" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background Blocky 'N' Structure */}
      <path 
        d="M20 20H45V80H20V20Z" 
        fill={textColor} 
      />
      <path 
        d="M55 20H80V80H55V20Z" 
        fill={textColor} 
      />
      
      {/* The Precise Slash Diagonal */}
      <path 
        d="M25 25L75 75" 
        stroke="currentColor" 
        strokeWidth="12" 
        strokeLinecap="square"
      />
      
      {/* Masking the middle to create the 'Precise Slash' gaps */}
      <rect x="45" y="0" width="10" height="100" fill="transparent" />
    </svg>
  );
};

export default NexusLogo;

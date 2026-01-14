import React from 'react';

// Simple SVG logo (can be replaced with any SVG or image)
const Logo: React.FC<{size?: number}> = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="8" width="40" height="32" rx="8" fill="#4361ee"/>
    <rect x="12" y="16" width="24" height="16" rx="4" fill="#fff"/>
    <rect x="18" y="22" width="12" height="4" rx="2" fill="#4361ee"/>
  </svg>
);

export default Logo;

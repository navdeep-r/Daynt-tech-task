import React from 'react';

export const Card = ({ children, className = '', ...props }) => (
  <div className={`rounded-2xl ${className}`} {...props}>{children}</div>
);

export const CardHeader = ({ children, className = '', ...props }) => (
  <div className={`p-4 ${className}`} {...props}>{children}</div>
);

export const CardContent = ({ children, className = '', ...props }) => (
  <div className={`p-4 ${className}`} {...props}>{children}</div>
);

export const CardTitle = ({ children }) => (
  <h3 className="text-lg font-bold">{children}</h3>
);

export const CardDescription = ({ children }) => (
  <p className="text-lg text-gray-600">{children}</p>
);

export default Card;

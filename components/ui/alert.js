import React from 'react';

export const Alert = ({ children, className = '', ...props }) => (
  <div role="alert" className={`p-4 rounded-lg ${className}`} {...props}>{children}</div>
);

export const AlertDescription = ({ children }) => (
  <div className="ml-3">{children}</div>
);

export default Alert;

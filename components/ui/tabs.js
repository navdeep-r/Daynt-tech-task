import React from 'react';

export const Tabs = ({ value, onValueChange, className = '', children }) => (
  <div className={className}>{React.Children.map(children, child => child)}</div>
);

export const TabsList = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const TabsTrigger = ({ value, children, className = '', onClick }) => (
  <button type="button" onClick={() => onClick ? onClick(value) : null} className={className} data-value={value}>{children}</button>
);

export default Tabs;

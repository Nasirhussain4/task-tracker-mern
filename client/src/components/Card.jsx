import React from 'react';

export default function Card({ title, children, className = '', ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
      {title && <h3 className="card-title">{title}</h3>}
      {children}
    </div>
  );
}

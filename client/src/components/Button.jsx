import React from 'react';

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn btn-${variant} ${className}`}
      style={disabled || loading ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
      {...props}
    >
      {loading ? (
        <span 
          className="spinner" 
          style={{ 
            width: '16px', 
            height: '16px', 
            borderWidth: '2px', 
            margin: 0, 
            display: 'inline-block' 
          }}
        ></span>
      ) : (
        children
      )}
    </button>
  );
}

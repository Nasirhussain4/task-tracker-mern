import React from 'react';
import { MdErrorOutline } from 'react-icons/md';

export default function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder = '',
  options = [],
  ...props
}) {
  const isSelect = type === 'select';
  const isTextarea = type === 'textarea';

  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={name}>
          {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
        </label>
      )}
      
      {isSelect ? (
        <div className="select-wrapper">
          <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            className="select-control"
            style={error ? { borderColor: 'var(--danger)' } : {}}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ) : isTextarea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="input-control"
          placeholder={placeholder}
          style={error ? { borderColor: 'var(--danger)' } : {}}
          {...props}
        />
      ) : (
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="input-control"
          placeholder={placeholder}
          style={error ? { borderColor: 'var(--danger)' } : {}}
          {...props}
        />
      )}

      {error && (
        <p className="validation-error">
          <MdErrorOutline style={{ fontSize: '1rem', flexShrink: 0 }} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

import React from 'react';

export default function Skeleton({ count = 3 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div className="skeleton-card" key={idx}>
          <div className="skeleton-text skeleton-title"></div>
          <div className="skeleton-text skeleton-desc"></div>
          <div className="skeleton-text skeleton-desc-short"></div>
          <div className="skeleton-card-meta" style={{ display: 'flex', gap: '0.8rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
            <div className="skeleton-text skeleton-badge"></div>
            <div className="skeleton-text skeleton-badge"></div>
          </div>
          <div className="skeleton-text skeleton-actions"></div>
        </div>
      ))}
    </>
  );
}

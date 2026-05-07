import React from 'react';
import { toDateString } from '../utils/dateUtils';

export default function Tooltip({ date, occupancy, bookings, position }) {
  if (!date || !position) return null;

  const d = new Date(toDateString(date) + 'T00:00:00');
  const dateFormatted = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div style={{
      position: 'fixed',
      left: position.x + 15,
      top: position.y + 15,
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      boxShadow: 'var(--shadow-lg)',
      borderRadius: '10px',
      padding: '16px',
      width: '220px',
      zIndex: 100,
      pointerEvents: 'none',
      animation: 'fadeIn 150ms ease-in-out',
    }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      
      <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text)', marginBottom: '8px' }}>
        {dateFormatted}
      </div>
      
      {occupancy === 0 ? (
        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          No bookings tonight
        </div>
      ) : (
        <>
          <div style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: '500', marginBottom: '8px' }}>
            {occupancy} / 10 rooms occupied
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {bookings.slice(0, 4).map(b => (
              <div key={b.id} style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span style={{ fontWeight: '500', color: 'var(--text)' }}>{b.guestName}</span> &middot; Room {b.roomNumber}
              </div>
            ))}
            {bookings.length > 4 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '4px', fontStyle: 'italic' }}>
                + {bookings.length - 4} more
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

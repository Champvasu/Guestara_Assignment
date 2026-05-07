import React from 'react';
import BookingRow from './BookingRow';
import { formatDateDisplay } from '../utils/dateUtils';
import { exportBookingsCSV } from '../utils/csvExport';

export default function BookingPanel({ bookings, selection, onClose }) {
  if (!selection) return null;

  const minStr = selection.start <= selection.end ? selection.start : selection.end;
  const maxStr = selection.start <= selection.end ? selection.end : selection.start;

  const dateDisplay = minStr === maxStr 
    ? formatDateDisplay(minStr)
    : `${formatDateDisplay(minStr).replace(/, \d{4}$/, '')} \u2013 ${formatDateDisplay(maxStr)}`;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start'
      }}>
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', color: 'var(--text)' }}>Bookings</h2>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{dateDisplay}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: '500' }}>
              {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} found
            </div>
            
            {bookings.length > 0 && (
              <button
                onClick={() => exportBookingsCSV(bookings, minStr, maxStr)}
                style={{
                  padding: '4px 8px',
                  background: 'transparent',
                  color: 'var(--accent)',
                  border: '1px solid var(--accent)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={(e) => { e.target.style.background = 'var(--accent-light)' }}
                onMouseOut={(e) => { e.target.style.background = 'transparent' }}
              >
                Export CSV
              </button>
            )}
          </div>
        </div>
        <button 
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1.5rem',
            lineHeight: '1',
            cursor: 'pointer',
            color: 'var(--text-light)',
            padding: '4px',
            marginTop: '-4px'
          }}
        >&times;</button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {bookings.length === 0 ? (
          <div style={{ padding: '64px 20px', textAlign: 'center', color: 'var(--text-light)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '3rem', opacity: 0.5 }}>📅</div>
            <div style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>No bookings in this range</div>
            <div style={{ fontSize: '0.875rem' }}>Select a different date range or adjust your filters.</div>
          </div>
        ) : (
          bookings.map(b => <BookingRow key={b.id} booking={b} />)
        )}
      </div>
    </div>
  );
}

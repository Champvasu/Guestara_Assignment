import React from 'react';
import { formatDateDisplay, getNights } from '../utils/dateUtils';

export default function BookingRow({ booking }) {
  const nights = getNights(booking.checkIn, booking.checkOut);
  
  const getStatusStyle = (status) => {
    switch(status?.toLowerCase()) {
      case 'confirmed':
        return { background: 'var(--status-confirmed-bg)', color: 'var(--status-confirmed)' };
      case 'cancelled':
        return { background: 'var(--status-cancelled-bg)', color: 'var(--status-cancelled)' };
      case 'checked_in':
        return { background: 'var(--status-checked-in-bg)', color: 'var(--status-checked-in)' };
      case 'checked_out':
        return { background: 'var(--status-checked-out-bg)', color: 'var(--status-checked-out)' };
      default:
        return { background: 'var(--surface-2)', color: 'var(--text)' };
    }
  };

  const statusStyle = getStatusStyle(booking.status);

  return (
    <div style={{
      padding: '16px',
      borderBottom: '1px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontWeight: '600', color: 'var(--text)', fontSize: '1rem' }}>
          {booking.guestName}
        </div>
        <div style={{
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          fontWeight: '600',
          textTransform: 'uppercase',
          ...statusStyle
        }}>
          {booking.status?.replace('_', ' ')}
        </div>
      </div>
      
      <div style={{ fontSize: '0.875rem', color: 'var(--text)' }}>
        Room {booking.roomNumber} &middot; {booking.roomType}
      </div>
      
      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
        <span>{formatDateDisplay(booking.checkIn)} &ndash; {formatDateDisplay(booking.checkOut)}</span>
        <span style={{ fontWeight: '500' }}>{nights} {nights === 1 ? 'night' : 'nights'}</span>
      </div>
      
      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '4px' }}>
        via {booking.source}
      </div>
    </div>
  );
}

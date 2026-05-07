import React from 'react';
import { formatMonthYear } from '../utils/dateUtils';

export default function CalendarHeader({ year, month, onPrev, onNext, onToday, viewMode, setViewMode }) {
  const monthName = formatMonthYear(year, month);

  const buttonStyle = {
    padding: '8px 16px',
    background: 'var(--surface)',
    color: 'var(--accent)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s',
  };

  const navButtonStyle = {
    ...buttonStyle,
    background: 'transparent',
    border: 'none',
    fontSize: '1.25rem',
    padding: '4px 12px',
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginBottom: '16px',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '16px',
      borderRadius: 'var(--radius-md) var(--radius-md) 0 0'
    }}>
      <button 
        onClick={onToday} 
        style={buttonStyle}
        onMouseOver={(e) => { e.target.style.background = 'var(--accent-light)'; e.target.style.borderColor = 'var(--accent-muted)'; }}
        onMouseOut={(e) => { e.target.style.background = 'var(--surface)'; e.target.style.borderColor = 'var(--border)'; }}
      >
        Today
      </button>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div className="view-toggle" style={{
          display: 'flex',
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: '20px',
          overflow: 'hidden'
        }}>
          <button 
            className={viewMode === 'occupancy' ? 'active' : ''}
            onClick={() => setViewMode('occupancy')}
            style={{
              padding: '6px 16px',
              background: viewMode === 'occupancy' ? 'var(--accent)' : 'transparent',
              color: viewMode === 'occupancy' ? '#fff' : 'var(--text-muted)',
              border: 'none',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontSize: '0.875rem'
            }}
          >
            Occupancy
          </button>
          <button 
            className={viewMode === 'revenue' ? 'active' : ''}
            onClick={() => setViewMode('revenue')}
            style={{
              padding: '6px 16px',
              background: viewMode === 'revenue' ? 'var(--accent)' : 'transparent',
              color: viewMode === 'revenue' ? '#fff' : 'var(--text-muted)',
              border: 'none',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontSize: '0.875rem'
            }}
          >
            Revenue
          </button>
        </div>
        <button 
          onClick={onPrev} 
          style={navButtonStyle}
          onMouseOver={(e) => e.target.style.color = 'var(--accent-hover)'}
          onMouseOut={(e) => e.target.style.color = 'var(--accent)'}
        >
          ‹
        </button>
        
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', minWidth: '200px', textAlign: 'center' }}>
          {monthName}
        </h2>
        
        <button 
          onClick={onNext} 
          style={navButtonStyle}
          onMouseOver={(e) => e.target.style.color = 'var(--accent-hover)'}
          onMouseOut={(e) => e.target.style.color = 'var(--accent)'}
        >
          ›
        </button>
      </div>
    </div>
  );
}

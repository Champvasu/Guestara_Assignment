import React, { useState } from 'react';
import { getOccupancyColor, getRevenueColor } from '../utils/colorUtils';
import { formatRevenueShort } from '../utils/dateUtils';

export default function DayCell({ date, occupancy, isCurrentMonth, isSelected, isFocused, isToday, onMouseDown, onMouseEnter, onMouseLeave, onFocus, viewMode, revenue, maxDailyRevenue }) {
  const [isHovered, setIsHovered] = useState(false);
  const dayNumber = date.getDate();
  const bgColor = viewMode === 'revenue'
    ? getRevenueColor(revenue, maxDailyRevenue, isCurrentMonth)
    : getOccupancyColor(occupancy, isCurrentMonth);

  return (
    <div 
      tabIndex={0}
      onFocus={() => onFocus?.(date)}
      onMouseDown={(e) => { onFocus?.(date); onMouseDown?.(date, e); }}
      onMouseEnter={(e) => { setIsHovered(true); onMouseEnter?.(date, e); }}
      onMouseLeave={(e) => { setIsHovered(false); onMouseLeave?.(date, e); }}
      style={{
        background: bgColor,
        minHeight: '80px',
        borderRadius: 'var(--radius-md)',
        padding: '8px',
        cursor: 'pointer',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: isFocused ? 2 : 1,
        border: isToday ? '1.5px solid var(--accent)' : '1px solid var(--border)',
        outline: isSelected ? '2px solid var(--accent)' : 'none',
        outlineOffset: '-2px',
        boxShadow: isFocused ? '0 0 0 3px var(--accent), 0 0 0 5px white' : 'none',
        color: 'var(--text)',
        transform: isHovered ? 'scale(1.02)' : 'scale(1)',
        filter: isHovered ? 'brightness(1.1)' : 'brightness(1)',
        transition: 'all 100ms ease',
      }}
    >
      {isSelected && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(37,99,235,0.15)',
          borderRadius: 'calc(var(--radius-md) - 2px)',
          pointerEvents: 'none'
        }} />
      )}
      
      <div style={{ 
        fontWeight: '500', 
        opacity: isCurrentMonth ? 1 : 0.35,
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        {dayNumber}
        {isToday && (
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent)'
          }} />
        )}
      </div>
      
      {viewMode === 'revenue' && revenue > 0 && (
        <div style={{ 
          alignSelf: 'flex-end', 
          fontFamily: "'DM Mono', monospace", 
          fontSize: '0.875rem', 
          fontWeight: '500',
          color: revenue >= (maxDailyRevenue * 0.7) ? '#ffffff' : 'var(--text)',
          zIndex: 1
        }}>
          {formatRevenueShort(revenue)}
        </div>
      )}
      {viewMode !== 'revenue' && occupancy > 0 && (
        <div style={{ 
          alignSelf: 'flex-end', 
          fontFamily: "'DM Mono', monospace", 
          fontSize: '0.875rem', 
          fontWeight: '500',
          color: occupancy >= 7 ? '#ffffff' : 'var(--text)',
          zIndex: 1
        }}>
          {occupancy}/10
        </div>
      )}
    </div>
  );
}

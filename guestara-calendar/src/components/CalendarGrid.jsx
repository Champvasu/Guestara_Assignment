import React, { useRef, useEffect, useState, useMemo } from 'react';
import { getCalendarDays, toDateString, bookingOverlapsRange } from '../utils/dateUtils';
import DayCell from './DayCell';
import Tooltip from './Tooltip';

export default function CalendarGrid({ year, month, occupancyMap, selection, onSelectionChange, filteredBookings, viewMode, revenueMap, maxDailyRevenue, focusedDate, onDayFocus }) {
  const days = getCalendarDays(year, month);
  const weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  
  const todayStr = toDateString(new Date());

  const isDragging = useRef(false);
  const dragAnchor = useRef(null);
  
  const [tooltip, setTooltip] = useState({ visible: false, date: null, position: { x: 0, y: 0 } });

  useEffect(() => {
    const onMouseUp = () => {
      isDragging.current = false;
    };
    document.addEventListener('mouseup', onMouseUp);
    return () => document.removeEventListener('mouseup', onMouseUp);
  }, []);

  const handleMouseDown = (date, e) => {
    isDragging.current = true;
    dragAnchor.current = date;
    setTooltip(prev => ({ ...prev, visible: false }));
    
    const dateStr = toDateString(date);
    if (onSelectionChange) {
      onSelectionChange({ start: dateStr, end: dateStr });
    }
  };

  const handleMouseEnter = (date, e) => {
    if (!isDragging.current) {
      setTooltip({ visible: true, date, position: { x: e.clientX, y: e.clientY } });
      return;
    }
    
    if (dragAnchor.current) {
      const anchor = dragAnchor.current;
      const start = anchor <= date ? anchor : date;
      const end = anchor <= date ? date : anchor;
      
      if (onSelectionChange) {
        onSelectionChange({ start: toDateString(start), end: toDateString(end) });
      }
    }
  };

  const handleMouseLeave = () => {
    setTooltip(prev => ({ ...prev, visible: false }));
  };

  const isDateSelected = (date) => {
    if (!selection || !selection.start || !selection.end) return false;
    const dateStr = toDateString(date);
    const startStr = toDateString(selection.start);
    const endStr = toDateString(selection.end);
    
    return dateStr >= startStr && dateStr <= endStr;
  };

  const tooltipBookings = useMemo(() => {
    if (!tooltip.visible || !tooltip.date || !filteredBookings) return [];
    const dateStr = toDateString(tooltip.date);
    return filteredBookings.filter(b => bookingOverlapsRange(b, dateStr, dateStr) && b.status?.toLowerCase() !== 'cancelled');
  }, [tooltip.visible, tooltip.date, filteredBookings]);

  return (
    <div style={{ padding: '0 16px 16px', position: 'relative' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px',
        marginBottom: '12px',
        textAlign: 'center',
        fontWeight: '500',
        color: 'var(--text-muted)'
      }}>
        {weekDays.map(d => <div key={d}>{d}</div>)}
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px'
      }}>
        {days.map((date, i) => {
          const dateStr = toDateString(date);
          const cellMonth = date.getMonth() + 1;
          const isCurrentMonth = cellMonth === month;
          
          return (
            <DayCell
              key={`${dateStr}-${i}`}
              date={date}
              occupancy={occupancyMap.get(dateStr) || 0}
              isCurrentMonth={isCurrentMonth}
              isSelected={isDateSelected(date)}
              isToday={dateStr === todayStr}
              isFocused={focusedDate && toDateString(date) === toDateString(focusedDate)}
              onFocus={() => onDayFocus?.(date)}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              viewMode={viewMode}
              revenue={revenueMap.get(dateStr) || 0}
              maxDailyRevenue={maxDailyRevenue}
            />
          );
        })}
      </div>
      
      {tooltip.visible && tooltip.date && (
        <Tooltip 
          date={tooltip.date}
          occupancy={occupancyMap.get(toDateString(tooltip.date)) || 0}
          bookings={tooltipBookings}
          position={tooltip.position}
        />
      )}
    </div>
  );
}

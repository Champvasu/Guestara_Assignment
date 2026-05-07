import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useBookings } from './hooks/useBookings';
import { restoreMonth, saveMonth, restoreFilters, saveFilters } from './utils/storage';
import { buildOccupancyMap, bookingOverlapsRange, buildRevenueMap } from './utils/dateUtils';
import CalendarHeader from './components/CalendarHeader';
import CalendarGrid from './components/CalendarGrid';
import BookingPanel from './components/BookingPanel';
import StatsStrip from './components/StatsStrip';
import FilterPanel from './components/FilterPanel';

function App() {
  const { bookings, loading, error, refetch } = useBookings();
  
  const [currentMonth, setCurrentMonth] = useState(() => {
    const saved = restoreMonth();
    if (saved) return saved;
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  
  const [filters, setFilters] = useState(() => restoreFilters());
  const [selection, setSelection] = useState(null);
  const [viewMode, setViewMode] = useState('occupancy');
  const [focusedDate, setFocusedDate] = useState(null);

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const roomMatch = filters.roomTypes.length === 0 || filters.roomTypes.includes(b.roomType);
      const sourceMatch = filters.sources.length === 0 || filters.sources.includes(b.source);
      const statusMatch = filters.statuses.length === 0 || filters.statuses.includes(b.status);
      return roomMatch && sourceMatch && statusMatch;
    });
  }, [bookings, filters]);

  const occupancyMap = useMemo(() => buildOccupancyMap(filteredBookings), [filteredBookings]);

  const revenueMap = useMemo(
    () => buildRevenueMap(filteredBookings),
    [filteredBookings]
  );

  const maxDailyRevenue = useMemo(
    () => Math.max(...revenueMap.values(), 1),
    [revenueMap]
  );

  const panelBookings = useMemo(() => {
    if (!selection || !selection.start || !selection.end) return [];
    const minStr = selection.start <= selection.end ? selection.start : selection.end;
    const maxStr = selection.start <= selection.end ? selection.end : selection.start;
    return filteredBookings.filter(b => bookingOverlapsRange(b, minStr, maxStr));
  }, [filteredBookings, selection]);

  const handlePrev = useCallback(() => {
    setCurrentMonth(prev => {
      let newMonth = prev.month - 1;
      let newYear = prev.year;
      if (newMonth < 1) {
        newMonth = 12;
        newYear -= 1;
      }
      saveMonth(newYear, newMonth);
      return { year: newYear, month: newMonth };
    });
    setSelection(null);
  }, []);

  const handleNext = useCallback(() => {
    setCurrentMonth(prev => {
      let newMonth = prev.month + 1;
      let newYear = prev.year;
      if (newMonth > 12) {
        newMonth = 1;
        newYear += 1;
      }
      saveMonth(newYear, newMonth);
      return { year: newYear, month: newMonth };
    });
    setSelection(null);
  }, []);

  const handleToday = useCallback(() => {
    const now = new Date();
    const newMonth = { year: now.getFullYear(), month: now.getMonth() + 1 };
    saveMonth(newMonth.year, newMonth.month);
    setCurrentMonth(newMonth);
    setSelection(null);
  }, []);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
    saveFilters(newFilters);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle if no input is focused
      if (['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)) return;

      if (!focusedDate) {
        // If nothing focused, focus today on any arrow key press
        if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
          setFocusedDate(new Date());
          e.preventDefault();
        }
        return;
      }

      const current = new Date(focusedDate);
      let next = null;

      switch(e.key) {
        case 'ArrowLeft':
          next = new Date(current);
          next.setDate(current.getDate() - 1);
          break;
        case 'ArrowRight':
          next = new Date(current);
          next.setDate(current.getDate() + 1);
          break;
        case 'ArrowUp':
          next = new Date(current);
          next.setDate(current.getDate() - 7);
          break;
        case 'ArrowDown':
          next = new Date(current);
          next.setDate(current.getDate() + 7);
          break;
        case 'Enter':
          if (focusedDate) {
            setSelection(prev => prev || { 
              start: focusedDate, 
              end: focusedDate 
            });
          }
          break;
        case 'Escape':
          setSelection(null);
          setFocusedDate(null);
          break;
        default:
          return;
      }

      if (next) {
        e.preventDefault();

        if (e.shiftKey) {
          setSelection(prev => {
            const anchor = prev?.start || focusedDate;
            const start = anchor <= next ? anchor : next;
            const end = anchor <= next ? next : anchor;
            return { start, end };
          });
        } else {
          setSelection({ start: next, end: next });
        }

        setFocusedDate(next);

        // Auto-navigate month if focus moves out of current month
        if (next.getMonth() + 1 !== currentMonth.month || 
            next.getFullYear() !== currentMonth.year) {
          setCurrentMonth({ 
            year: next.getFullYear(), 
            month: next.getMonth() + 1 
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedDate, currentMonth]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        <style>{`
          @keyframes pulse {
            0% { background-color: #e2e8f0; }
            100% { background-color: #f1f5f9; }
          }
          .skeleton {
            border-radius: var(--radius-sm);
            animation: pulse 1.2s ease infinite alternate;
          }
        `}</style>
        <nav style={{ padding: '16px 32px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div className="skeleton" style={{ width: '120px', height: '24px' }}></div>
        </nav>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', padding: '24px 32px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: '60px' }}></div>)}
        </div>
        <div style={{ flex: 1, padding: '40px 20px', maxWidth: '1000px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {[...Array(35)].map((_, i) => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: 'var(--radius-md)' }}></div>)}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg)' }}>
        <div style={{ 
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          padding: '32px', 
          textAlign: 'center',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          maxWidth: '400px'
        }}>
          <div style={{ fontSize: '3rem', color: 'var(--status-cancelled)', marginBottom: '16px', lineHeight: 1 }}>⚠</div>
          <h2 style={{ margin: '0 0 12px 0', fontSize: '1.25rem', color: 'var(--text)' }}>Failed to load bookings</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error.message || error}</p>
          <button onClick={refetch} style={{ padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: '600', transition: 'opacity 0.2s' }} onMouseOver={e=>e.target.style.opacity=0.9} onMouseOut={e=>e.target.style.opacity=1}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <nav style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
        flexShrink: 0,
        zIndex: 20
      }}>
        <div style={{ fontWeight: '600', fontSize: '1.25rem', color: 'var(--accent)' }}>Guestara</div>
        <div style={{ fontWeight: '500', color: 'var(--text-muted)' }}>Booking Calendar</div>
      </nav>

      <StatsStrip bookings={filteredBookings} year={currentMonth.year} month={currentMonth.month} viewMode={viewMode} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '40px 20px' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <FilterPanel filters={filters} onChange={handleFilterChange} />
              <p style={{ color: 'var(--text-muted)', fontWeight: '500', margin: 0, padding: '8px 0' }}>
                {filteredBookings.length} {filteredBookings.length === 1 ? 'booking' : 'bookings'} displayed
              </p>
            </div>
            
            <div style={{ 
              background: 'var(--surface)', 
              padding: '24px', 
              borderRadius: 'var(--radius-lg)', 
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-md)'
            }}>
              {filteredBookings.length === 0 && (
                <div style={{ padding: '12px', background: 'var(--status-checked-in-bg)', color: 'var(--status-checked-in)', borderRadius: 'var(--radius-md)', marginBottom: '16px', textAlign: 'center', fontWeight: '500' }}>
                  No bookings match current filters
                </div>
              )}
              
              <CalendarHeader 
                year={currentMonth.year} 
                month={currentMonth.month}
                onPrev={handlePrev}
                onNext={handleNext}
                onToday={handleToday}
                viewMode={viewMode}
                setViewMode={setViewMode}
              />
              
              <CalendarGrid 
                year={currentMonth.year}
                month={currentMonth.month}
                occupancyMap={occupancyMap}
                selection={selection}
                onSelectionChange={setSelection}
                filteredBookings={filteredBookings}
                viewMode={viewMode}
                revenueMap={revenueMap}
                maxDailyRevenue={maxDailyRevenue}
                focusedDate={focusedDate}
                onDayFocus={setFocusedDate}
              />
            </div>
            
            {focusedDate && (
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', opacity: 0.8 }}>
                Use arrow keys to navigate · Shift + Arrow to select range · Enter to view bookings
              </div>
            )}
          </div>
        </div>

        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '320px',
          transform: selection ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 250ms ease',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
          zIndex: 30
        }}>
          <BookingPanel 
            bookings={panelBookings} 
            selection={selection} 
            onClose={() => setSelection(null)} 
          />
        </div>
      </div>
    </div>
  );
}

export default App;

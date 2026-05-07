import React, { useState } from 'react';

const ROOM_TYPES = ['Standard', 'Deluxe', 'Suite', 'Penthouse'];
const SOURCES = ['Direct', 'Airbnb', 'Expedia', 'Booking.com', 'Agoda', 'Walk-in'];
const STATUSES = ['confirmed', 'checked_in', 'checked_out', 'cancelled'];

export default function FilterPanel({ filters, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (category, value, allValues) => {
    const current = filters[category];
    const isAllSelected = current.length === 0;
    
    let next;
    if (isAllSelected) {
      // Unchecking from 'all selected' means selecting everything except this value
      next = allValues.filter(v => v !== value);
    } else {
      if (current.includes(value)) {
        next = current.filter(v => v !== value);
      } else {
        next = [...current, value];
      }
    }

    // If everything is selected (or unchecking the last item leads to nothing selected), 
    // reset to empty array which represents 'All'
    if (next.length === allValues.length || next.length === 0) {
      next = [];
    }

    onChange({ ...filters, [category]: next });
  };

  const totalActive = filters.roomTypes.length + filters.sources.length + filters.statuses.length;

  return (
    <div style={{ position: 'relative', zIndex: 50 }}>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          style={{
            padding: '8px 16px',
            background: isOpen ? 'var(--accent-light)' : 'var(--surface)',
            color: isOpen ? 'var(--accent-hover)' : 'var(--text)',
            border: `1px solid ${isOpen ? 'var(--accent-muted)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          Filters {isOpen ? '▴' : '▾'}
        </button>
        
        {totalActive > 0 && (
          <span style={{ 
            background: 'var(--accent)', 
            color: '#ffffff', 
            padding: '4px 10px', 
            borderRadius: '9999px', 
            fontSize: '0.75rem',
            fontWeight: '600'
          }}>
            {totalActive} active {totalActive === 1 ? 'filter' : 'filters'}
          </span>
        )}
      </div>

      <div style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        opacity: isOpen ? 1 : 0,
        visibility: isOpen ? 'visible' : 'hidden',
        transform: isOpen ? 'translateY(0)' : 'translateY(-10px)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        marginTop: '8px',
        pointerEvents: isOpen ? 'auto' : 'none'
      }}>
        <div style={{
          padding: '24px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-xl), 0 10px 40px rgba(0,0,0,0.1)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '32px',
          width: 'max-content',
          maxWidth: 'calc(100vw - 64px)'
        }}>
          <FilterGroup 
            title="Room Type" 
            options={ROOM_TYPES} 
            selected={filters.roomTypes.length === 0 ? ROOM_TYPES : filters.roomTypes}
            onChange={(val) => handleToggle('roomTypes', val, ROOM_TYPES)} 
          />
          <FilterGroup 
            title="Source" 
            options={SOURCES} 
            selected={filters.sources.length === 0 ? SOURCES : filters.sources}
            onChange={(val) => handleToggle('sources', val, SOURCES)} 
          />
          <FilterGroup 
            title="Status" 
            options={STATUSES} 
            selected={filters.statuses.length === 0 ? STATUSES : filters.statuses}
            onChange={(val) => handleToggle('statuses', val, STATUSES)} 
          />
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, options, selected, onChange }) {
  return (
    <div>
      <h3 style={{ 
        fontSize: '0.875rem', 
        color: 'var(--text-muted)', 
        fontWeight: '600', 
        marginBottom: '16px', 
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      }}>
        {title}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {options.map(opt => (
          <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text)' }}>
            <input 
              type="checkbox" 
              checked={selected.includes(opt)}
              onChange={() => onChange(opt)}
              style={{
                accentColor: 'var(--accent)',
                width: '16px',
                height: '16px',
                cursor: 'pointer'
              }}
            />
            {opt.replace('_', ' ')}
          </label>
        ))}
      </div>
    </div>
  );
}

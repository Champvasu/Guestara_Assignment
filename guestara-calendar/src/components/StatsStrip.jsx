import React, { useMemo } from 'react';
import { toDateString, buildOccupancyMap, bookingOverlapsRange, buildRevenueMap } from '../utils/dateUtils';

export default function StatsStrip({ bookings, year, month, viewMode }) {
  const stats = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0); // Day 0 of next month = last day of this month
    const startStr = toDateString(firstDay);
    const endStr = toDateString(lastDay);
    
    const daysInMonth = lastDay.getDate();

    const monthBookings = bookings.filter(b => 
      b.status?.toLowerCase() !== 'cancelled' && bookingOverlapsRange(b, startStr, endStr)
    );

    const totalRevenue = monthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const formattedRevenue = new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR', 
      maximumFractionDigits: 0 
    }).format(totalRevenue);

    const roomCounts = {};
    const roomRevenue = {};
    for (const b of monthBookings) {
      roomCounts[b.roomType] = (roomCounts[b.roomType] || 0) + 1;
      roomRevenue[b.roomType] = (roomRevenue[b.roomType] || 0) + (b.totalAmount || 0);
    }
    let mostBookedRoomType = 'N/A';
    let maxCount = 0;
    for (const [type, count] of Object.entries(roomCounts)) {
      if (count > maxCount) {
        maxCount = count;
        mostBookedRoomType = type;
      }
    }
    let bestRoomTypeByRevenue = 'N/A';
    let maxRoomRevenue = 0;
    for (const [type, rev] of Object.entries(roomRevenue)) {
      if (rev > maxRoomRevenue) {
        maxRoomRevenue = rev;
        bestRoomTypeByRevenue = type;
      }
    }

    const occupancyMap = buildOccupancyMap(bookings); 
    const revenueMap = buildRevenueMap(bookings);
    let occupiedRoomNights = 0;
    let busiestDayStr = null;
    let maxOccupancy = -1;
    let highestRevenueDayStr = null;
    let maxRevenue = -1;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = toDateString(new Date(year, month - 1, d));
      const count = occupancyMap.get(dateStr) || 0;
      occupiedRoomNights += count;
      if (count > maxOccupancy) {
        maxOccupancy = count;
        busiestDayStr = dateStr;
      }

      const rev = revenueMap.get(dateStr) || 0;
      if (rev > maxRevenue) {
        maxRevenue = rev;
        highestRevenueDayStr = dateStr;
      }
    }

    const avgOccupancy = Math.round((occupiedRoomNights / (daysInMonth * 10)) * 100);
    
    let busiestDay = 'N/A';
    if (busiestDayStr && maxOccupancy > 0) {
      const d = new Date(busiestDayStr + 'T00:00:00');
      busiestDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    let highestRevenueDay = 'N/A';
    if (highestRevenueDayStr && maxRevenue > 0) {
      const d = new Date(highestRevenueDayStr + 'T00:00:00');
      highestRevenueDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    const avgDailyRevenue = totalRevenue / daysInMonth;
    const formattedAvgDailyRevenue = new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR', 
      maximumFractionDigits: 0 
    }).format(avgDailyRevenue);

    return { 
      formattedRevenue, 
      avgOccupancy, 
      mostBookedRoomType, 
      busiestDay,
      highestRevenueDay,
      formattedAvgDailyRevenue,
      bestRoomTypeByRevenue
    };
  }, [bookings, year, month]);

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '24px',
      justifyContent: 'space-between',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '24px 32px',
      flexShrink: 0
    }}>
      {viewMode === 'occupancy' ? (
        <>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Total Revenue" value={stats.formattedRevenue} /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Avg Occupancy" value={`${stats.avgOccupancy}%`} /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Top Room Type" value={stats.mostBookedRoomType} /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Busiest Day" value={stats.busiestDay} /></div>
        </>
      ) : (
        <>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Total Revenue" value={stats.formattedRevenue} highlight /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Highest Rev Day" value={stats.highestRevenueDay} /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Avg Daily Rev" value={stats.formattedAvgDailyRevenue} /></div>
          <div style={{ flex: '1 1 200px' }}><StatCard label="Top Room Type" value={stats.bestRoomTypeByRevenue} /></div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ 
        fontSize: '0.875rem', 
        color: highlight ? 'var(--accent)' : 'var(--text-muted)', 
        fontWeight: '600', 
        textTransform: 'uppercase', 
        letterSpacing: '0.05em' 
      }}>
        {label}
      </div>
      <div style={{ 
        fontSize: '1.75rem', 
        fontFamily: "'DM Mono', monospace", 
        fontWeight: '500', 
        color: highlight ? 'var(--accent)' : 'var(--text)' 
      }}>
        {value}
      </div>
    </div>
  );
}

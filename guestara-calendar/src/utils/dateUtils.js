export function toDateString(date) {
  if (typeof date === 'string') return date.slice(0, 10);
  
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOccupiedNights(booking) {
  const checkIn = new Date(booking.checkIn + 'T00:00:00');
  const checkOut = new Date(booking.checkOut + 'T00:00:00');
  const nights = [];
  
  let current = new Date(checkIn);
  while (current < checkOut) {
    nights.push(toDateString(current));
    current.setDate(current.getDate() + 1);
  }
  
  return nights;
}

export function buildOccupancyMap(bookings) {
  const map = new Map();
  for (const booking of bookings) {
    if (booking.status?.toLowerCase() === 'cancelled') continue;
    
    const nights = getOccupiedNights(booking);
    for (const night of nights) {
      map.set(night, (map.get(night) || 0) + 1);
    }
  }
  return map;
}

export function bookingOverlapsRange(booking, startDate, endDate) {
  return booking.checkIn <= toDateString(endDate) && booking.checkOut > toDateString(startDate);
}

export function getCalendarDays(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const days = [];
  
  // Start the week on Monday (ISO 8601 standard) because it aligns better with business 
  // and weekend planning (Saturday/Sunday grouped at the end of the row).
  const startOffset = (firstDay.getDay() + 6) % 7;
  
  for (let i = startOffset; i > 0; i--) {
    days.push(new Date(year, month - 1, 1 - i));
  }
  
  let current = new Date(year, month - 1, 1);
  while (current.getMonth() === month - 1) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  let nextMonthDay = new Date(current);
  while (days.length % 7 !== 0) {
    days.push(new Date(nextMonthDay));
    nextMonthDay.setDate(nextMonthDay.getDate() + 1);
  }
  
  return days;
}

export function getNights(checkIn, checkOut) {
  return Math.round((new Date(checkOut + 'T00:00:00') - new Date(checkIn + 'T00:00:00')) / 86400000);
}

export function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  // If a stale Date object slips through from HMR, convert it to a string safely
  if (typeof dateStr !== 'string') {
    dateStr = toDateString(dateStr);
  }
  const d = new Date(dateStr.includes('T') ? dateStr : dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatMonthYear(year, month) {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

export function buildRevenueMap(bookings) {
  const map = new Map();
  for (const booking of bookings) {
    if (booking.status?.toLowerCase() === 'cancelled') continue;
    
    const nights = getNights(booking.checkIn, booking.checkOut);
    if (nights <= 0) continue;
    
    const revenuePerNight = (booking.totalAmount || 0) / nights;
    const occupiedNights = getOccupiedNights(booking);
    
    for (const night of occupiedNights) {
      map.set(night, (map.get(night) || 0) + revenuePerNight);
    }
  }
  return map;
}

export function formatRevenueShort(amount) {
  if (amount >= 100000) return "₹" + (amount/100000).toFixed(1) + "L";
  if (amount >= 1000) return "₹" + (amount/1000).toFixed(1) + "k";
  return "₹" + amount.toFixed(0);
}

if (import.meta.env.DEV) {
  console.log('--- dateUtils tests ---');
  console.log('getOccupiedNights:', getOccupiedNights({
    checkIn: '2026-02-10', checkOut: '2026-02-13', status: 'confirmed'
  }));
  console.log('getCalendarDays Feb 2026:', getCalendarDays(2026, 2));
}

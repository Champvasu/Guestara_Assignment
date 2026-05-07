import { getNights } from './dateUtils';

export function exportBookingsCSV(bookings, startDate, endDate) {
  const headers = ['ID', 'Guest Name', 'Room Number', 'Room Type', 'Check-In', 'Check-Out', 'Nights', 'Guests', 'Amount (INR)', 'Status', 'Source'];
  
  const rows = bookings.map(b => {
    const nights = getNights(b.checkIn, b.checkOut);
    
    const escapeCSV = (str) => {
      if (str == null) return '""';
      const s = String(str);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    return [
      escapeCSV(b.id),
      escapeCSV(b.guestName),
      escapeCSV(b.roomNumber),
      escapeCSV(b.roomType),
      escapeCSV(b.checkIn),
      escapeCSV(b.checkOut),
      nights,
      escapeCSV(b.guests),
      escapeCSV(b.totalAmount),
      escapeCSV(b.status),
      escapeCSV(b.source)
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  const filename = `bookings-${startDate}-to-${endDate}.csv`;
  a.download = filename;
  
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

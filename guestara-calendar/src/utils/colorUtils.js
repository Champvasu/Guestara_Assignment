export function getOccupancyColor(count, isCurrentMonth = true) {
  if (count === 0) return isCurrentMonth ? '#ffffff' : '#f8fafc';
  
  const ratio = Math.min(count / 10, 1);
  const hue = 214;
  const saturation = 80;
  // Use the same lightness curve so the heat signature matches exactly
  const lightness = 97 - ratio * 52;
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

export function getRevenueColor(amount, maxAmount, isCurrentMonth = true) {
  if (amount === 0) return isCurrentMonth ? '#ffffff' : '#f8fafc';
  
  const ratio = Math.min(amount / maxAmount, 1);
  const hue = 142;
  const saturation = 70;
  // Use the same lightness curve so the heat signature matches exactly
  const lightness = 97 - ratio * 55;
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

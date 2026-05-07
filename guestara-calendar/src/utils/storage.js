export function saveMonth(year, month) {
  try {
    localStorage.setItem("guestara_month", JSON.stringify({ year, month }));
  } catch (error) {
    console.error("Failed to save month to localStorage", error);
  }
}

export function restoreMonth() {
  try {
    const data = localStorage.getItem("guestara_month");
    if (!data) return null;
    
    const parsed = JSON.parse(data);
    if (parsed && typeof parsed.year === 'number' && typeof parsed.month === 'number') {
      return parsed;
    }
    return null;
  } catch (error) {
    console.error("Failed to restore month from localStorage", error);
    return null;
  }
}

export function saveFilters(filters) {
  try {
    localStorage.setItem("guestara_filters", JSON.stringify(filters));
  } catch (error) {
    console.error("Failed to save filters to localStorage", error);
  }
}

export function restoreFilters() {
  const defaultFilters = { roomTypes: [], sources: [], statuses: [] };
  try {
    const data = localStorage.getItem("guestara_filters");
    if (!data) return defaultFilters;
    
    const parsed = JSON.parse(data);
    if (parsed && typeof parsed === 'object') {
      return {
        roomTypes: Array.isArray(parsed.roomTypes) ? parsed.roomTypes : defaultFilters.roomTypes,
        sources: Array.isArray(parsed.sources) ? parsed.sources : defaultFilters.sources,
        statuses: Array.isArray(parsed.statuses) ? parsed.statuses : defaultFilters.statuses
      };
    }
    return defaultFilters;
  } catch (error) {
    console.error("Failed to restore filters from localStorage", error);
    return defaultFilters;
  }
}

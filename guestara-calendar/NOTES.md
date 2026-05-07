Create a NOTES.md file in the project root with this exact content:

# Notes

## Open-Scope Features Chosen

### 1. Revenue Heatmap Mode
I added a toggle between Occupancy and Revenue view modes.
Occupancy alone does not tell the full business picture — 
a hotel at 80% capacity on Standard rooms is very different 
from 80% on Penthouses. Revenue mode distributes each 
booking's totalAmount across its occupied nights and 
visualizes which nights are actually generating the most 
money using a green color scale. The data was already in 
bookings.json (totalAmount field) so no mock data was needed.

### 2. Keyboard Navigation
Arrow keys move focus day by day. Shift + Arrow extends the 
selection range. Enter opens the booking panel. Escape clears 
the selection. The assignment listed this explicitly and it 
makes sense for a tool used hundreds of times a day — power 
users can work without touching the mouse.

### 3. CSV Export
When a date range is selected, an Export CSV button appears 
in the booking panel. It downloads all overlapping bookings 
as a structured CSV file named with the exact date range. 
Implemented using Blob and URL.createObjectURL — no libraries.

### 4. Hover Tooltip
Hovering a cell shows a quick preview tooltip — date, 
occupancy count, and guest names staying that night. 
Lets the front desk scan information without clicking.

### 5. Stats Strip
A header bar showing total revenue, average occupancy 
percentage, top room type, and busiest day for the current 
month. All metrics update when filters are applied.

## Key Design Decisions

### Monday-First Grid
I chose Monday as the first day of the week following the 
ISO 8601 standard. For a hotel operations tool this makes 
more sense than Sunday-first because weekends (Saturday and 
Sunday) appear grouped together at the end of each row, 
making weekend occupancy patterns easier to spot at a glance.

### UI Theme
Before writing any CSS I visited guestara.com and matched 
the visual language — light interface, blue accents, Inter 
font, rounded cards. The goal was for this tool to feel like 
it could ship inside Guestara's actual product rather than 
looking like a standalone intern project.

### Refs Over State for Drag
isDragging and dragAnchor are stored in useRef not useState. 
Mouse enter fires on every cell during a drag — useState 
would cause dozens of re-renders per second. Refs track the 
value silently with no render cost.

### Derived State with useMemo
Filtered bookings, occupancy map, revenue map, stats, and 
panel data are all computed with useMemo rather than stored 
in separate useState. One source of truth (raw bookings array) 
with everything else flowing from it in one direction.

### Timezone-Safe Date Parsing
Dates are parsed as new Date(dateStr + 'T00:00:00') instead 
of bare string parsing. Without the time suffix JavaScript 
treats date strings as UTC midnight which shifts the date 
to the previous day for users in IST or EST timezones.

## Trade-offs Made

### No Unit Tests
Given the 5-day timeline I prioritized correctness of the 
core logic over test coverage. The date utility functions 
(getOccupiedNights, buildOccupancyMap, getCalendarDays) 
are the highest priority candidates for unit tests and 
are pure functions that would be straightforward to test.

### App.jsx Size
App.jsx holds more logic than ideal. The global state, 
useMemo blocks, and layout all live there. It works and 
is readable but would benefit from splitting.

### Mobile Not Implemented
The assignment stated desktop-only is acceptable so I 
focused entirely on desktop quality rather than making 
compromises for responsive layout.

## What I Would Do Differently With More Time

1. Extract drag selection into a useDragSelection custom hook
2. Extract keyboard navigation into a useKeyboardNav custom hook  
3. Add unit tests for all date utility functions
4. Add a Gantt/timeline view per room as a second view mode
5. Add a search box to find bookings by guest name
6. Improve mobile layout
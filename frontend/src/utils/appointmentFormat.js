export const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', borderColor: '#93c5fd' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e', borderColor: '#5eead4' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c', borderColor: '#fdba74' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', borderColor: '#d1d5db' },
};

export function formatDateDDMMYYYY(value) {
  if (!value) return '';
  const dateObj = new Date(value);
  if (Number.isNaN(dateObj.getTime())) return String(value);
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const year = dateObj.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  if (total < 60) return total + ' min';
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  return hours + ' h' + (remainder ? ' ' + String(remainder).padStart(2, '0') + ' min' : '');
}

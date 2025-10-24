export const credentials = {
  username: 'Admin',
  password: 'admin123'
};

// Fechas cortas: hoy y mañana (formato YYYY-MM-DD)
export function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function uniqueNote(prefix = 'E2E Leave'): string {
  return `${prefix} ${new Date().toISOString()}`;
}

// Algunos tipos comunes del demo (ajusta si tu instancia muestra otros)
export const leaveTypeExample = 'CAN - Personal'; // o 'US - Vacation' / 'CAN - Bereavement'

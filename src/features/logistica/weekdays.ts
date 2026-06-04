/**
 * Días de la semana en formato ISO (1 = lunes … 7 = domingo), que es lo que espera el
 * back en recurrence.days_of_week. Usado por WeekdayPicker y por la vista de detalle.
 */
export const WEEKDAYS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mié' },
  { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' },
  { value: 6, label: 'Sáb' },
  { value: 7, label: 'Dom' },
]

/** Formatea [1,3,5] → "Lun, Mié, Vie" (en orden). */
export function formatWeekdays(days: number[]): string {
  return WEEKDAYS.filter((d) => days.includes(d.value))
    .map((d) => d.label)
    .join(', ')
}

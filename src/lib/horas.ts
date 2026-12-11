/**
 * Utilidades para las horas de capacitación de los cursos.
 */

/** Suma las horas de los cursos (tipo 'curso') que las tienen registradas. */
export function totalHorasCursos(items: { tipo?: string; horas?: number | null }[]): number {
  return items
    .filter((i) => i.tipo === 'curso' && typeof i.horas === 'number' && i.horas > 0)
    .reduce((sum, i) => sum + (i.horas as number), 0)
}

/** Formatea horas con separador de miles: 2002 -> "2,002". */
export function formatHoras(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export function aFecha(v: unknown): Date | null {
  if (v == null || v === '') return null;
  if (Array.isArray(v)) {
    const [y, m, d, h = 0, mi = 0, s = 0] = v as number[];
    return new Date(y, m - 1, d, h, mi, s);
  }
  const f = new Date(v as string | number);
  return isNaN(f.getTime()) ? null : f;
}

export function mensajeError(e: any): string {
  if (e?.status === 0) return 'No se pudo conectar con el servidor';
  const m = e?.error?.mensaje;
  const detalles = e?.error?.errores ? Object.values(e.error.errores).join('. ') : '';
  return detalles ? `${m}: ${detalles}` : (m ?? 'Ocurrió un error inesperado');
}

export const ESTADOS_COLOR: Record<string, string> = {
  BORRADOR: '#5b6b86', PRESENTADA: '#0a52c7', EN_REVISION: '#0a52c7', OBSERVADA: '#b26a00',
  SUBSANADA: '#0a52c7', DERIVADA: '#0a52c7', APROBADA: '#1b7f3b', DENEGADA: '#b00020', CANCELADA: '#5b6b86',
};
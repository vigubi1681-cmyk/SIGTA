export interface SolicitudResumen {
  id: number;
  codigoSolicitud: string;
  tipoTramite: string;
  nombreTramite: string;
  estadoCodigo: string;
  estado: string;
  solicitante: string;
  nombreComercial: string | null;
  direccionEstablecimiento: string | null;
  areaActual: string | null;
  fechaPresentacion: string | null;
  creadoEn: string;
}

export interface Adjunto {
  id: number;
  tipoDocumento: string;
  nombreArchivo: string;
  mimeType: string;
  tamanioBytes: number;
  estadoRevision: string;
  observacionRevision: string | null;
  cargadoEn: string;
}

export interface Historial {
  id: number;
  estadoAnterior: string | null;
  estadoNuevo: string;
  usuario: string | null;
  areaDestino: string | null;
  comentario: string | null;
  registradoEn: string;
}

export interface Documento {
  id: number;
  numeroDocumento: string;
  tipoDocumento: string;
  fechaEmision: string;
  fechaVencimiento: string | null;
  estado: string;
  tienePdf: boolean;
  codigoSolicitud: string;
}

// Detalle: el backend devuelve muchos campos según el tipo de trámite
export type SolicitudDetalle = Record<string, any>;

export interface Area { id: number; codigo: string; nombre: string; }

export interface Verificacion {
  numeroDocumento: string;
  tipoDocumento: string;
  fechaEmision: string;
  fechaVencimiento: string | null;
  estado: string;
  titular: string;
  nombreComercial: string | null;
  direccionEstablecimiento: string | null;
}
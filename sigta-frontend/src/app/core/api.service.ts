import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_URL } from './config';
import { Adjunto, Documento, Historial, SolicitudDetalle, SolicitudResumen, Area, Verificacion } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  crearEstablecimiento(body: object) {
    return this.http.post<{ id: number }>(`${API_URL}/establecimientos`, body);
  }

  crearSolicitud(tipo: 'licencia' | 'anuncio' | 'duplicado', body: object) {
    return this.http.post<{ id: number; codigo: string }>(`${API_URL}/solicitudes/${tipo}`, body);
  }

  presentar(id: number) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/presentar`, {});
  }

  subsanar(id: number, comentario: string) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/subsanar`, { comentario });
  }

  cancelar(id: number, comentario: string) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/cancelar`, { comentario });
  }

  listar(estado?: string, texto?: string) {
    let params = new HttpParams();
    if (estado) params = params.set('estado', estado);
    if (texto) params = params.set('texto', texto);
    return this.http.get<SolicitudResumen[]>(`${API_URL}/solicitudes`, { params });
  }

  registro(persona: object, password: string) {
    return this.http.post<{ usuarioId: number; personaId: number }>(
      `${API_URL}/auth/registro`, { persona, password });
  }

  areas() { return this.http.get<Area[]>(`${API_URL}/areas`); }

  revisar(id: number) { return this.http.post<void>(`${API_URL}/solicitudes/${id}/revisar`, {}); }

  observar(id: number, comentario: string) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/observar`, { comentario });
  }

  denegar(id: number, comentario: string) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/denegar`, { comentario });
  }

  derivar(id: number, areaCodigo: string, instruccion: string) {
    return this.http.post<void>(`${API_URL}/solicitudes/${id}/derivar`, { areaCodigo, instruccion });
  }

  aprobar(id: number) {
    return this.http.post<{ documentoId: number; numeroDocumento: string }>(
      `${API_URL}/solicitudes/${id}/aprobar`, {});
  }

  revisarAdjunto(solicitudId: number, adjuntoId: number, estado: string, observacion: string) {
    return this.http.post<void>(
      `${API_URL}/solicitudes/${solicitudId}/adjuntos/${adjuntoId}/revisar`, { estado, observacion });
  }

  verificar(token: string) {
    return this.http.get<Verificacion>(`${API_URL}/publico/verificar/${encodeURIComponent(token)}`);
  }

  obtener(id: number) {
    return this.http.get<SolicitudDetalle>(`${API_URL}/solicitudes/${id}`);
  }

  historial(id: number) {
    return this.http.get<Historial[]>(`${API_URL}/solicitudes/${id}/historial`);
  }

  adjuntos(id: number) {
    return this.http.get<Adjunto[]>(`${API_URL}/solicitudes/${id}/adjuntos`);
  }

  subirAdjunto(id: number, tipoDocumento: string, archivo: File) {
    const datos = new FormData();
    datos.append('tipoDocumento', tipoDocumento);
    datos.append('archivo', archivo);
    return this.http.post<Adjunto>(`${API_URL}/solicitudes/${id}/adjuntos`, datos);
  }

  documentos() {
    return this.http.get<Documento[]>(`${API_URL}/documentos`);
  }

  // Descarga con el token (un enlace normal no enviaría la cabecera Authorization)
  descargar(ruta: string, nombre: string) {
    return this.http.get(`${API_URL}${ruta}`, { responseType: 'blob' }).pipe(
      map((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nombre;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }),
    );
  }
}
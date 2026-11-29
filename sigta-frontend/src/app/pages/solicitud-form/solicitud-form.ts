import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Adjunto } from '../../core/models';
import { mensajeError } from '../../core/util';

type Tipo = 'licencia' | 'anuncio' | 'duplicado';

const CONFIG: Record<Tipo, { titulo: string; subtitulo: string; pasos: string[] }> = {
  licencia: {
    titulo: 'Licencia de Funcionamiento',
    subtitulo: 'Completa la información requerida para tu solicitud',
    pasos: ['Datos del solicitante', 'Datos del establecimiento', 'Información de seguridad', 'Documentos'],
  },
  anuncio: {
    titulo: 'Autorización de Anuncios',
    subtitulo: 'Complete la información del anuncio publicitario',
    pasos: ['Datos del solicitante', 'Datos del establecimiento', 'Características del anuncio', 'Documentos'],
  },
  duplicado: {
    titulo: 'Duplicado de Licencia de Funcionamiento',
    subtitulo: 'Proporciona los datos de tu licencia para solicitar un duplicado',
    pasos: ['Datos del solicitante', 'Datos de la licencia', 'Documentos'],
  },
};

@Component({
  selector: 'app-solicitud-form',
  imports: [FormsModule, RouterLink],
  template: `
    <nav class="miga"><a routerLink="/mis-tramites">Mis trámites</a> / {{ cfg.titulo }}</nav>
    <h1>{{ cfg.titulo }}</h1>
    <p class="gris">{{ cfg.subtitulo }}</p>

    <ol class="pasos">
      @for (p of cfg.pasos; track p; let i = $index) {
        <li [class.activo]="i === paso()" [class.hecho]="i < paso()">
          <span class="num">{{ i + 1 }}</span><span class="txt">{{ p }}</span>
        </li>
      }
    </ol>

    <section class="tarjeta">
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <!-- PASO 1: solicitante -->
      @if (paso() === 0) {
        <h2>Datos del solicitante</h2>
        <p>Tu solicitud se registrará a nombre de la cuenta con la que iniciaste sesión:</p>
        <p class="cuenta"><strong>{{ auth.correo() || 'Tu cuenta' }}</strong></p>
        <p class="gris">Tus datos personales (DNI, nombres, teléfono) son los que registraste al crear tu cuenta.</p>
      }

      <!-- PASO 2: establecimiento (licencia, anuncio) -->
      @if (paso() === 1 && tipo !== 'duplicado') {
        <h2>Datos del establecimiento</h2>
        <div class="rejilla">
          <label>Nombre comercial *
            <input [(ngModel)]="est.nombreComercial" maxlength="150" /></label>
          <label>Actividad económica
            <input [(ngModel)]="est.actividadEconomica" maxlength="150" /></label>
          <label class="ancho">Dirección *
            <input [(ngModel)]="est.direccion" maxlength="255" /></label>
          <label>Referencia
            <input [(ngModel)]="est.referencia" maxlength="255" /></label>
          <label>Área (m²)
            <input type="number" min="0" step="0.01" [(ngModel)]="est.areaM2" /></label>
          <label>Condición del titular
            <select [(ngModel)]="est.condicionTitular">
              <option value="PROPIETARIO">Propietario</option><option value="CONDUCTOR">Conductor</option>
              <option value="CESIONARIO">Cesionario</option><option value="OTRO">Otro</option>
            </select></label>
        </div>
      }

      <!-- PASO 3 licencia: seguridad -->
      @if (paso() === 2 && tipo === 'licencia') {
        <h2>Información de seguridad</h2>
        <label class="check">
          <input type="checkbox" [(ngModel)]="licencia.declaracionSeguridad" />
          Declaro que el establecimiento cumple las condiciones de seguridad exigidas. *
        </label>
        <label>Observaciones
          <textarea rows="3" [(ngModel)]="licencia.observaciones"></textarea></label>
      }

      <!-- PASO 3 anuncio: características -->
      @if (paso() === 2 && tipo === 'anuncio') {
        <h2>Características del anuncio</h2>
        <div class="rejilla">
          <label>Tipo de elemento *
            <input [(ngModel)]="anuncio.tipoElemento" placeholder="Ej. Letrero, panel, banderola" /></label>
          <label>Tipo de propiedad *
            <select [(ngModel)]="anuncio.tipoPropiedad">
              <option value="DOMINIO_PRIVADO">Dominio privado</option>
              <option value="DOMINIO_PUBLICO">Dominio público</option></select></label>
          <label>Alto (m) *
            <input type="number" min="0" step="0.01" [(ngModel)]="anuncio.altoM" /></label>
          <label>Ancho (m) *
            <input type="number" min="0" step="0.01" [(ngModel)]="anuncio.anchoM" /></label>
          <label>Material
            <input [(ngModel)]="anuncio.material" /></label>
          <label>N.º de caras
            <input type="number" min="1" step="1" [(ngModel)]="anuncio.numeroCaras" /></label>
          <label>Iluminación
            <select [(ngModel)]="anuncio.tipoIluminacion">
              <option value="SIN_ILUMINACION">Sin iluminación</option>
              <option value="ILUMINADO">Iluminado</option><option value="LUMINOSO">Luminoso</option></select></label>
          <label>Modalidad
            <select [(ngModel)]="anuncio.modalidad">
              <option value="PERMANENTE">Permanente</option><option value="TEMPORAL">Temporal</option></select></label>
          @if (anuncio.modalidad === 'TEMPORAL') {
            <label>Fecha de inicio <input type="date" [(ngModel)]="anuncio.fechaInicio" /></label>
            <label>Fecha de fin <input type="date" [(ngModel)]="anuncio.fechaFin" /></label>
          }
          <label class="ancho">Descripción del anuncio *
            <textarea rows="3" [(ngModel)]="anuncio.contenidoAnuncio"></textarea></label>
          <label class="ancho">Ubicación del anuncio
            <input [(ngModel)]="anuncio.descripcionUbicacion" /></label>
        </div>
      }

      <!-- PASO 2 duplicado: licencia + establecimiento -->
      @if (paso() === 1 && tipo === 'duplicado') {
        <h2>Datos de la licencia</h2>
        <div class="rejilla">
          <label>Número de licencia *
            <input [(ngModel)]="duplicado.numeroLicencia" /></label>
          <label>Motivo de la solicitud *
            <select [(ngModel)]="duplicado.motivo">
              <option value="PERDIDA">Pérdida</option><option value="DETERIORO">Deterioro</option>
              <option value="ROBO">Robo</option><option value="OTRO">Otro</option></select></label>
          <label class="ancho">Detalle del motivo
            <input [(ngModel)]="duplicado.detalleMotivo" /></label>
          <label>N.º de comprobante de pago
            <input [(ngModel)]="duplicado.numeroComprobantePago" /></label>
          <label>Fecha de pago
            <input type="date" [(ngModel)]="duplicado.fechaPago" /></label>
        </div>
        <h3>Establecimiento de la licencia</h3>
        <div class="rejilla">
          <label>Nombre comercial *
            <input [(ngModel)]="est.nombreComercial" maxlength="150" /></label>
          <label>Dirección *
            <input [(ngModel)]="est.direccion" maxlength="255" /></label>
        </div>
      }

      <!-- ÚLTIMO PASO: documentos -->
      @if (paso() === ultimo) {
        <h2>Documentos</h2>
        <p>Solicitud registrada como borrador: <strong>{{ codigo() }}</strong>. Adjunta tus documentos (PDF, PNG o JPG, máx. 10 MB) y luego presenta la solicitud.</p>
        <div class="rejilla">
          <label>Tipo de documento
            <input [(ngModel)]="tipoDoc" maxlength="120" placeholder="Ej. Plano de ubicación" /></label>
          <label>Archivo
            <input type="file" accept=".pdf,.png,.jpg,.jpeg" (change)="elegir($event)" /></label>
        </div>
        <button class="btn sec" type="button" (click)="subir()" [disabled]="trabajando() || !archivo">
          Subir archivo
        </button>
        <ul class="adjuntos">
          @for (a of adjuntos(); track a.id) {
            <li>{{ a.tipoDocumento }} — {{ a.nombreArchivo }} <small>({{ (a.tamanioBytes / 1024).toFixed(0) }} KB)</small></li>
          }
        </ul>
      }

      <div class="acciones">
        <a class="btn sec" routerLink="/inicio">Cancelar</a>
        @if (paso() < ultimo) {
          <button class="btn" type="button" (click)="siguiente()" [disabled]="trabajando()">
            {{ trabajando() ? 'Guardando…' : 'Siguiente' }}
          </button>
        } @else {
          <button class="btn" type="button" (click)="presentar()" [disabled]="trabajando()">
            Presentar solicitud
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    h1 { margin: 8px 0 0; } .gris { color: var(--gris); } .miga { font-size: .85rem; color: var(--gris); }
    .miga a { color: var(--azul); text-decoration: none; }
    .pasos { list-style: none; display: flex; gap: 8px; padding: 0; margin: 20px 0; flex-wrap: wrap; }
    .pasos li { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 140px; color: var(--gris); font-size: .85rem; }
    .num { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: #fff; border: 2px solid var(--borde); font-weight: 700; flex: none; }
    .activo { color: var(--texto); font-weight: 600; } .activo .num { background: var(--azul); color: #fff; border-color: var(--azul); }
    .hecho .num { background: var(--azul-claro); border-color: var(--azul); color: var(--azul); }
    .tarjeta { background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 24px; }
    h2 { margin-top: 0; font-size: 1.15rem; } h3 { margin: 20px 0 8px; font-size: 1rem; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-bottom: 14px; }
    .ancho { grid-column: 1 / -1; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: .85rem; font-weight: 600; }
    input, select, textarea { padding: 9px 11px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; font-weight: 400; background: #fff; }
    input:focus, select:focus, textarea:focus { outline: 2px solid var(--azul); border-color: transparent; }
    .check { flex-direction: row; align-items: flex-start; gap: 10px; font-weight: 400; margin-bottom: 14px; }
    .check input { margin-top: 3px; }
    .cuenta { background: var(--azul-claro); padding: 10px 14px; border-radius: 10px; display: inline-block; }
    .acciones { display: flex; justify-content: space-between; margin-top: 24px; }
    .btn.sec { background: #fff; color: var(--azul); border: 1px solid var(--azul); }
    .error { color: var(--error); margin-top: 0; } .adjuntos { margin: 14px 0 0; padding-left: 20px; }
  `,
})
export class SolicitudFormPage {
  private api = inject(ApiService);
  private router = inject(Router);
  auth = inject(AuthService);

  tipo = inject(ActivatedRoute).snapshot.data['tipo'] as Tipo;
  cfg = CONFIG[this.tipo];
  ultimo = this.cfg.pasos.length - 1;

  paso = signal(0);
  trabajando = signal(false);
  error = signal('');
  solicitudId = signal<number | null>(null);
  codigo = signal('');
  adjuntos = signal<Adjunto[]>([]);
  nPasos = computed(() => this.cfg.pasos.length);

  est = { nombreComercial: '', actividadEconomica: '', direccion: '', referencia: '',
          areaM2: null as number | null, condicionTitular: 'PROPIETARIO' };
  licencia = { declaracionSeguridad: false, observaciones: '' };
  anuncio = { tipoElemento: '', tipoPropiedad: 'DOMINIO_PRIVADO', material: '', altoM: null as number | null,
              anchoM: null as number | null, numeroCaras: 1, tipoIluminacion: 'SIN_ILUMINACION',
              contenidoAnuncio: '', descripcionUbicacion: '', modalidad: 'PERMANENTE',
              fechaInicio: '', fechaFin: '' };
  duplicado = { numeroLicencia: '', motivo: 'PERDIDA', detalleMotivo: '', numeroComprobantePago: '', fechaPago: '' };

  tipoDoc = '';
  archivo: File | null = null;

  // Mensaje si el paso actual está incompleto; null si es válido
  private validar(): string | null {
    const p = this.paso();
    const vacio = (s: string) => !s || !s.trim();
    if (this.tipo !== 'duplicado' && p === 1 && (vacio(this.est.nombreComercial) || vacio(this.est.direccion)))
      return 'El nombre comercial y la dirección son obligatorios';
    if (this.tipo === 'licencia' && p === 2 && !this.licencia.declaracionSeguridad)
      return 'Debes aceptar la declaración de seguridad';
    if (this.tipo === 'anuncio' && p === 2) {
      const a = this.anuncio;
      if (vacio(a.tipoElemento) || vacio(a.contenidoAnuncio)) return 'Indica el tipo de elemento y la descripción del anuncio';
      if (!a.altoM || !a.anchoM || a.altoM <= 0 || a.anchoM <= 0) return 'El alto y el ancho deben ser mayores a 0';
      if (a.modalidad === 'TEMPORAL' && (!a.fechaInicio || !a.fechaFin)) return 'Indica las fechas de inicio y fin';
    }
    if (this.tipo === 'duplicado' && p === 1) {
      if (vacio(this.duplicado.numeroLicencia)) return 'El número de licencia es obligatorio';
      if (vacio(this.est.nombreComercial) || vacio(this.est.direccion))
        return 'El nombre comercial y la dirección del establecimiento son obligatorios';
    }
    return null;
  }

  siguiente() {
    this.error.set('');
    const falla = this.validar();
    if (falla) { this.error.set(falla); return; }

    // Al terminar los pasos de datos se crea la solicitud (borrador) para poder adjuntar archivos
    if (this.paso() === this.ultimo - 1) { this.crear(); return; }
    this.paso.update((p) => p + 1);
  }

  private crear() {
    const personaId = this.auth.sesion()?.personaId;
    if (!personaId) { this.error.set('Tu cuenta no tiene datos de persona asociados'); return; }
    this.trabajando.set(true);

    const e = this.est;
    this.api.crearEstablecimiento({
      titularPersonaId: personaId,
      nombreComercial: e.nombreComercial.trim(),
      actividadEconomica: e.actividadEconomica.trim() || null,
      direccion: e.direccion.trim(),
      referencia: e.referencia.trim() || null,
      areaM2: e.areaM2 || null,
      condicionTitular: e.condicionTitular,
    }).subscribe({
      next: (est) => this.crearSolicitud(personaId, est.id),
      error: (err) => this.fallo(err),
    });
  }

  private crearSolicitud(personaId: number, establecimientoId: number) {
    const base = { solicitanteId: personaId, establecimientoId };
    let cuerpo: object;
    if (this.tipo === 'licencia') {
      cuerpo = { ...base, declaracionSeguridad: this.licencia.declaracionSeguridad,
                 observaciones: this.licencia.observaciones.trim() || null };
    } else if (this.tipo === 'anuncio') {
      const a = this.anuncio;
      cuerpo = { ...base, tipoElemento: a.tipoElemento.trim(), tipoPropiedad: a.tipoPropiedad,
                 material: a.material.trim() || null, altoM: a.altoM, anchoM: a.anchoM,
                 numeroCaras: a.numeroCaras || null, tipoIluminacion: a.tipoIluminacion,
                 contenidoAnuncio: a.contenidoAnuncio.trim(),
                 descripcionUbicacion: a.descripcionUbicacion.trim() || null, modalidad: a.modalidad,
                 fechaInicio: a.modalidad === 'TEMPORAL' ? a.fechaInicio : null,
                 fechaFin: a.modalidad === 'TEMPORAL' ? a.fechaFin : null };
    } else {
      const d = this.duplicado;
      cuerpo = { ...base, numeroLicencia: d.numeroLicencia.trim(), motivo: d.motivo,
                 detalleMotivo: d.detalleMotivo.trim() || null,
                 numeroComprobantePago: d.numeroComprobantePago.trim() || null,
                 fechaPago: d.fechaPago || null };
    }

    this.api.crearSolicitud(this.tipo, cuerpo).subscribe({
      next: (r) => {
        this.solicitudId.set(r.id);
        this.codigo.set(r.codigo);
        this.trabajando.set(false);
        this.paso.set(this.ultimo);
      },
      error: (err) => this.fallo(err),
    });
  }

  elegir(ev: Event) {
    this.archivo = (ev.target as HTMLInputElement).files?.[0] ?? null;
  }

  subir() {
    this.error.set('');
    const id = this.solicitudId();
    if (!id || !this.archivo) return;
    if (!this.tipoDoc.trim()) { this.error.set('Indica el tipo de documento'); return; }
    if (this.archivo.size > 10 * 1024 * 1024) { this.error.set('El archivo supera los 10 MB'); return; }

    this.trabajando.set(true);
    this.api.subirAdjunto(id, this.tipoDoc.trim(), this.archivo).subscribe({
      next: (a) => {
        this.adjuntos.update((l) => [...l, a]);
        this.archivo = null;
        this.tipoDoc = '';
        this.trabajando.set(false);
      },
      error: (err) => this.fallo(err),
    });
  }

  presentar() {
    const id = this.solicitudId();
    if (!id) return;
    this.error.set('');
    this.trabajando.set(true);
    this.api.presentar(id).subscribe({
      next: () => this.router.navigate(['/mis-tramites', id]),
      error: (err) => this.fallo(err),
    });
  }

  private fallo(err: unknown) {
    this.trabajando.set(false);
    this.error.set(mensajeError(err));
  }
}
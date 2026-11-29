import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Adjunto, Area, Documento, Historial, SolicitudDetalle } from '../../core/models';
import { ESTADOS_COLOR, aFecha, mensajeError } from '../../core/util';

@Component({
  selector: 'app-bandeja-detalle',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <nav class="miga"><a routerLink="/bandeja">Bandeja</a> / {{ s()?.['codigoSolicitud'] }}</nav>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (aviso()) { <p class="ok" role="status">{{ aviso() }}</p> }

    @if (s(); as sol) {
      <header class="cab">
        <div><h1>{{ sol['nombreTramite'] }}</h1><p class="gris">{{ sol['codigoSolicitud'] }}</p></div>
        <span class="chip" [style.background]="color(sol['estadoCodigo'])">{{ sol['estado'] }}</span>
      </header>

      <section class="tarjeta">
        <h2>Datos</h2>
        <dl>
          <dt>Solicitante</dt><dd>{{ sol['solicitante'] }} ({{ sol['numeroDocumento'] || sol['ruc'] }})</dd>
          <dt>Contacto</dt><dd>{{ sol['correo'] }} · {{ sol['telefono'] }}</dd>
          @if (sol['nombreComercial']) {
            <dt>Establecimiento</dt>
            <dd>{{ sol['nombreComercial'] }} — {{ sol['direccionEstablecimiento'] }}
              @if (sol['areaM2']) { · {{ sol['areaM2'] }} m² }</dd>
          }
          @if (sol['tipoElemento']) {
            <dt>Anuncio</dt>
            <dd>{{ sol['tipoElemento'] }} · {{ sol['altoM'] }} × {{ sol['anchoM'] }} m · {{ sol['modalidad'] }}
              <div>{{ sol['contenidoAnuncio'] }}</div></dd>
          }
          @if (sol['numeroLicenciaDeclarado']) {
            <dt>Licencia declarada</dt><dd>{{ sol['numeroLicenciaDeclarado'] }} · {{ sol['motivo'] }}</dd>
          }
          @if (sol['areaActual']) { <dt>Área actual</dt><dd>{{ sol['areaActual'] }}</dd> }
          <dt>Presentada</dt><dd>{{ fecha(sol['fechaPresentacion']) | date: 'dd/MM/yyyy HH:mm' }}</dd>
        </dl>
      </section>

      @if (documento(); as doc) {
        <section class="tarjeta destaca">
          <h2>Documento emitido</h2>
          <p><strong>{{ doc.numeroDocumento }}</strong> · {{ doc.estado }}</p>
          @if (doc.tienePdf) {
            <button class="btn" type="button" (click)="bajarDocumento(doc)">Descargar PDF</button>
          }
        </section>
      }

      <section class="tarjeta">
        <h2>Acciones</h2>
        @let est = sol['estadoCodigo'];
        @if (est === 'PRESENTADA' || est === 'SUBSANADA' || est === 'DERIVADA') {
          <button class="btn" type="button" (click)="revisar()" [disabled]="trabajando()">Tomar a revisión</button>
        }
        @if (est === 'EN_REVISION') {
          <label>Comentario (obligatorio para observar o denegar)
            <textarea rows="3" [(ngModel)]="comentario"></textarea></label>
          <div class="botones">
            @if (evalua()) {
              <button class="btn aprobar" type="button" (click)="aprobar()" [disabled]="trabajando()">Aprobar y emitir documento</button>
              <button class="btn aviso" type="button" (click)="observar()" [disabled]="trabajando()">Observar</button>
              <button class="btn peligro" type="button" (click)="denegar()" [disabled]="trabajando()">Denegar</button>
            }
          </div>
          <h3>Derivar a otra área</h3>
          <div class="botones">
            <select [(ngModel)]="areaCodigo">
              <option value="">Selecciona un área</option>
              @for (a of areas(); track a.id) { <option [value]="a.codigo">{{ a.nombre }}</option> }
            </select>
            <input [(ngModel)]="instruccion" placeholder="Instrucción para el área" />
            <button class="btn sec" type="button" (click)="derivar()" [disabled]="trabajando()">Derivar</button>
          </div>
        }
        @if (!['PRESENTADA','SUBSANADA','DERIVADA','EN_REVISION'].includes(est)) {
          <p class="gris">No hay acciones disponibles en este estado.</p>
        }
      </section>

      <section class="tarjeta">
        <h2>Adjuntos</h2>
        @if (adjuntos().length === 0) { <p class="gris">Sin archivos adjuntos.</p> }
        @for (a of adjuntos(); track a.id) {
          <div class="adj">
            <div>
              <strong>{{ a.tipoDocumento }}</strong> — {{ a.nombreArchivo }}
              <small class="gris">· {{ a.estadoRevision }}</small>
              @if (a.observacionRevision) { <em class="gris"> ({{ a.observacionRevision }})</em> }
              <button class="enlace" type="button" (click)="bajarAdjunto(a)">Descargar</button>
            </div>
            @if (evalua() && rev[a.id]) {
              <div class="botones">
                <select [(ngModel)]="rev[a.id].estado">
                  <option value="VALIDADO">Validado</option><option value="OBSERVADO">Observado</option>
                  <option value="RECHAZADO">Rechazado</option></select>
                <input [(ngModel)]="rev[a.id].obs" placeholder="Observación (opcional)" />
                <button class="btn sec" type="button" (click)="revisarAdjunto(a)" [disabled]="trabajando()">Guardar</button>
              </div>
            }
          </div>
        }
      </section>

      <section class="tarjeta">
        <h2>Historial</h2>
        <ol class="linea">
          @for (h of historial(); track h.id) {
            <li><strong>{{ h.estadoNuevo }}</strong>
              <small class="gris"> · {{ fecha(h.registradoEn) | date: 'dd/MM/yyyy HH:mm' }}@if (h.usuario) { · {{ h.usuario }} }</small>
              @if (h.areaDestino) { <div class="gris">Derivada a: {{ h.areaDestino }}</div> }
              @if (h.comentario) { <div>{{ h.comentario }}</div> }
            </li>
          }
        </ol>
      </section>
    }
  `,
  styles: `
    .miga { font-size: .85rem; color: var(--gris); } .miga a { color: var(--azul); text-decoration: none; }
    .cab { display: flex; justify-content: space-between; gap: 12px; margin: 8px 0 16px; }
    h1 { margin: 0; font-size: 1.5rem; } h3 { margin: 18px 0 8px; font-size: .95rem; } .gris { color: var(--gris); }
    .chip { color: #fff; padding: 4px 14px; border-radius: 999px; font-weight: 600; font-size: .85rem; align-self: start; }
    .tarjeta { background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 20px; margin-bottom: 16px; }
    .destaca { border-color: #1b7f3b; background: #f1faf4; } h2 { margin: 0 0 12px; font-size: 1.05rem; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0; }
    dt { font-weight: 600; color: var(--gris); } dd { margin: 0; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: .85rem; font-weight: 600; margin-bottom: 10px; }
    textarea, input, select { padding: 8px 10px; border: 1px solid var(--borde); border-radius: 10px; font: inherit; background: #fff; }
    .botones { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .btn.aprobar { background: #1b7f3b; } .btn.aviso { background: #b26a00; } .btn.peligro { background: var(--error); }
    .btn.sec { background: #fff; color: var(--azul); border: 1px solid var(--azul); }
    .adj { padding: 10px 0; border-bottom: 1px solid var(--borde); display: flex; flex-direction: column; gap: 8px; }
    .enlace { background: none; border: 0; color: var(--azul); font-weight: 600; text-decoration: underline; }
    .linea { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 10px; }
    .error { color: var(--error); } .ok { color: #1b7f3b; font-weight: 600; }
  `,
})
export class BandejaDetallePage {
  private api = inject(ApiService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  auth = inject(AuthService);

  s = signal<SolicitudDetalle | null>(null);
  historial = signal<Historial[]>([]);
  adjuntos = signal<Adjunto[]>([]);
  areas = signal<Area[]>([]);
  documento = signal<Documento | null>(null);
  error = signal('');
  aviso = signal('');
  trabajando = signal(false);

  comentario = '';
  areaCodigo = '';
  instruccion = '';
  rev: Record<number, { estado: string; obs: string }> = {};

  fecha = aFecha;
  color = (c: string) => ESTADOS_COLOR[c] ?? '#5b6b86';
  evalua = () => this.auth.tieneRol('EVALUADOR', 'ADMINISTRADOR');

  constructor() {
    this.api.areas().subscribe({ next: (a) => this.areas.set(a), error: () => { /* sin áreas */ } });
    this.cargar();
  }

  private cargar() {
    forkJoin({
      s: this.api.obtener(this.id), h: this.api.historial(this.id),
      a: this.api.adjuntos(this.id), d: this.api.documentos(),
    }).subscribe({
      next: ({ s, h, a, d }) => {
        this.s.set(s);
        this.historial.set(h);
        this.adjuntos.set(a);
        a.forEach((x) => (this.rev[x.id] ??= { estado: 'VALIDADO', obs: '' }));
        this.documento.set(d.find((x) => x.codigoSolicitud === s['codigoSolicitud']) ?? null);
      },
      error: (e) => this.error.set(e.status === 404 ? 'La solicitud no existe' : mensajeError(e)),
    });
  }

  revisar() { this.ejecutar(this.api.revisar(this.id), 'La solicitud está en revisión'); }

  observar() {
    if (!this.comentario.trim()) { this.error.set('Escribe el detalle de la observación'); return; }
    this.ejecutar(this.api.observar(this.id, this.comentario.trim()), 'Solicitud observada');
  }

  denegar() {
    if (!this.comentario.trim()) { this.error.set('Escribe el motivo de la denegatoria'); return; }
    if (!confirm('¿Denegar esta solicitud? Esta acción es final.')) return;
    this.ejecutar(this.api.denegar(this.id, this.comentario.trim()), 'Solicitud denegada');
  }

  derivar() {
    if (!this.areaCodigo) { this.error.set('Selecciona el área de destino'); return; }
    this.ejecutar(this.api.derivar(this.id, this.areaCodigo, this.instruccion.trim()), 'Solicitud derivada');
  }

  aprobar() {
    if (!confirm('¿Aprobar y emitir el documento? Esta acción es final.')) return;
    this.ejecutar(this.api.aprobar(this.id), 'Solicitud aprobada. Documento emitido');
  }

  revisarAdjunto(a: Adjunto) {
    const r = this.rev[a.id];
    this.ejecutar(this.api.revisarAdjunto(this.id, a.id, r.estado, r.obs.trim()), 'Adjunto actualizado');
  }

  private ejecutar(obs: Observable<unknown>, mensaje: string) {
    this.error.set('');
    this.aviso.set('');
    this.trabajando.set(true);
    obs.subscribe({
      next: () => {
        this.trabajando.set(false);
        this.aviso.set(mensaje);
        this.comentario = ''; this.instruccion = ''; this.areaCodigo = '';
        this.cargar();
      },
      error: (e) => { this.trabajando.set(false); this.error.set(mensajeError(e)); },
    });
  }

  bajarAdjunto(a: Adjunto) {
    this.api.descargar(`/solicitudes/${this.id}/adjuntos/${a.id}/archivo`, a.nombreArchivo)
      .subscribe({ error: () => this.error.set('No se pudo descargar el archivo') });
  }

  bajarDocumento(d: Documento) {
    this.api.descargar(`/documentos/${d.id}/pdf`, `${d.numeroDocumento}.pdf`)
      .subscribe({ error: () => this.error.set('No se pudo descargar el documento') });
  }
}
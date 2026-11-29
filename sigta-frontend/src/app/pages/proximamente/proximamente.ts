import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-proximamente',
  template: `
    <section class="caja">
      <h1>{{ titulo }}</h1>
      <p>Esta sección se construye en la siguiente parte.</p>
    </section>
  `,
  styles: `
    .caja { background: #fff; border: 1px solid var(--borde); border-radius: 16px; padding: 28px; }
    h1 { margin: 0 0 8px; font-size: 1.4rem; }
    p { margin: 0; color: var(--gris); }
  `,
})
export class ProximamentePage {
  titulo = inject(ActivatedRoute).snapshot.data['titulo'] ?? 'Sección';
}
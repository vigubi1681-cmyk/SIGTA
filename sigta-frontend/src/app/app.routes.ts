import { Routes } from '@angular/router';
import { autenticadoGuard, rolGuard } from './core/guards';
import { Layout } from './layout/layout';
import { BandejaPage } from './pages/bandeja/bandeja';
import { BandejaDetallePage } from './pages/bandeja-detalle/bandeja-detalle';
import { InicioPage } from './pages/inicio/inicio';
import { LoginPage } from './pages/login/login';
import { MisTramitesPage } from './pages/mis-tramites/mis-tramites';
import { ProximamentePage } from './pages/proximamente/proximamente';
import { RegistroPage } from './pages/registro/registro';
import { SolicitudDetallePage } from './pages/solicitud-detalle/solicitud-detalle';
import { SolicitudFormPage } from './pages/solicitud-form/solicitud-form';
import { VerificarPage } from './pages/verificar/verificar';

const PERSONAL = rolGuard('MESA_PARTES', 'EVALUADOR', 'ADMINISTRADOR');
const CIUDADANO = rolGuard('CIUDADANO');

export const routes: Routes = [
  // Públicas
  { path: 'login', component: LoginPage },
  { path: 'registro', component: RegistroPage },
  { path: 'verificar/:token', component: VerificarPage },

  // Privadas
  {
    path: '',
    component: Layout,
    canActivate: [autenticadoGuard],
    children: [
      { path: 'inicio', component: InicioPage },

      // Ciudadano
      { path: 'mis-tramites', component: MisTramitesPage, canActivate: [CIUDADANO] },
      { path: 'mis-tramites/:id', component: SolicitudDetallePage, canActivate: [CIUDADANO] },
      { path: 'tramites/licencia', component: SolicitudFormPage, canActivate: [CIUDADANO], data: { tipo: 'licencia' } },
      { path: 'tramites/anuncio', component: SolicitudFormPage, canActivate: [CIUDADANO], data: { tipo: 'anuncio' } },
      { path: 'tramites/duplicado', component: SolicitudFormPage, canActivate: [CIUDADANO], data: { tipo: 'duplicado' } },

      // Personal municipal
      { path: 'bandeja', component: BandejaPage, canActivate: [PERSONAL] },
      { path: 'bandeja/:id', component: BandejaDetallePage, canActivate: [PERSONAL] },

      { path: 'notificaciones', component: ProximamentePage, data: { titulo: 'Notificaciones' } },
      { path: 'perfil', component: ProximamentePage, data: { titulo: 'Perfil' } },
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
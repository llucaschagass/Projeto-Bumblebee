import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { FrotaComponent } from './pages/frota/frota.component';
import { SobreComponent } from './pages/sobre/sobre.component';
import { NossaFrotaComponent } from './pages/nossa-frota/nossa-frota.component';
import { ReservarComponent } from './pages/reservar/reservar.component';
import { EntrarComponent } from './pages/entrar/entrar.component';
import { MinhasReservasComponent } from './pages/minhas-reservas/minhas-reservas.component';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
    { path: '', component: HomeComponent, title: 'Bumblebee Rent a Car' },
    { path: 'sobre', component: SobreComponent, title: 'Sobre · Bumblebee' },
    { path: 'nossa-frota', component: NossaFrotaComponent, title: 'Nossa Frota · Bumblebee' },
    { path: 'grupo/:id', component: FrotaComponent, title: 'Categoria · Bumblebee' },
    { path: 'reservar', component: ReservarComponent, title: 'Reservar · Bumblebee' },
    { path: 'entrar', component: EntrarComponent, title: 'Entrar · Bumblebee' },
    { path: 'minhas-reservas', component: MinhasReservasComponent, canActivate: [authGuard], title: 'Minhas Reservas · Bumblebee' },
    { path: '**', redirectTo: '' },
];

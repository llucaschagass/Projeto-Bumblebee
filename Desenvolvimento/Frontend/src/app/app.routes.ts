import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { FrotaComponent } from './pages/frota/frota.component';
import { SobreComponent } from './pages/sobre/sobre.component';
import { NossaFrotaComponent } from './pages/nossa-frota/nossa-frota.component';
import { ReservarComponent } from './pages/reservar/reservar.component';

export const routes: Routes = [
    { path: '', component: HomeComponent, title: 'Bumblebee Rent a Car' },
    { path: 'sobre', component: SobreComponent, title: 'Sobre · Bumblebee' },
    { path: 'nossa-frota', component: NossaFrotaComponent, title: 'Nossa Frota · Bumblebee' },
    { path: 'grupo/:id', component: FrotaComponent, title: 'Categoria · Bumblebee' },
    { path: 'reservar', component: ReservarComponent, title: 'Reservar · Bumblebee' },
    { path: '**', redirectTo: '' },
];

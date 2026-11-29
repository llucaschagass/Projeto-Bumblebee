import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Reserva } from '../models/reserva.model';

/** Endpoints da área do cliente (o token é enviado pelo authInterceptor). */
@Injectable({ providedIn: 'root' })
export class ContaService {
  private apiUrl = `${API_URL}/conta`;

  constructor(private http: HttpClient) {}

  reservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/reservas`);
  }

  cancelar(id: number): Observable<Reserva> {
    return this.http.patch<Reserva>(`${this.apiUrl}/reservas/${id}/cancelar`, {});
  }
}

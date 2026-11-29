import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Grupo } from '../models/grupo.model';
import { API_URL } from '../api.config';
import { paraIso } from '../utils/datas';

@Injectable({ providedIn: 'root' })
export class GrupoService {
  private apiUrl = `${API_URL}/grupos`;

  constructor(private http: HttpClient) {}

  listar(): Observable<Grupo[]> {
    return this.http.get<Grupo[]>(this.apiUrl);
  }

  /** inicio/fim no formato do datetime-local; são convertidos para ISO antes do envio. */
  pesquisarDisponibilidade(inicio: string, fim: string): Observable<Grupo[]> {
    const params = new HttpParams()
      .set('inicio', paraIso(inicio))
      .set('fim', paraIso(fim));

    return this.http.get<Grupo[]>(`${this.apiUrl}/disponibilidade`, { params });
  }

  obterPorId(id: number): Observable<Grupo> {
    return this.http.get<Grupo>(`${this.apiUrl}/${id}`);
  }
}

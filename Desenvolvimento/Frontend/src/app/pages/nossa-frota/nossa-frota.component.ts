import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GrupoService } from '../../services/grupo.service';
import { Grupo } from '../../models/grupo.model';
import { mensagemDeErro } from '../../utils/datas';
import { iconeDoGrupo } from '../../utils/grupo-icone';

@Component({
  selector: 'app-nossa-frota',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './nossa-frota.component.html',
  styleUrl: './nossa-frota.component.scss'
})
export class NossaFrotaComponent implements OnInit {
  grupos: Grupo[] = [];
  loading = true;
  erro = '';
  icone = iconeDoGrupo;

  constructor(private grupoService: GrupoService) { }

  ngOnInit(): void {
    this.carregarGrupos();
  }

  carregarGrupos() {
    this.loading = true;
    this.erro = '';
    this.grupoService.listar().subscribe({
      next: (dados) => {
        this.grupos = dados;
        this.loading = false;
      },
      error: (err) => {
        this.erro = mensagemDeErro(err);
        this.loading = false;
      }
    });
  }
}

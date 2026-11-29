import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BeeIconComponent } from '../bee-icon/bee-icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule, BeeIconComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  ano = new Date().getFullYear();
}

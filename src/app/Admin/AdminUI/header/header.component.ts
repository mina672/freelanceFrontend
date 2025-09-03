import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  @Input() title: string = '';
  @Input() subtitle?: string;
  /**
   * Optionally pass a FontAwesome icon class, e.g. 'fas fa-tachometer-alt'.
   */
  @Input() icon?: string;
}


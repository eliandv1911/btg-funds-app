import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [NgClass],
  templateUrl: 'badge.component.html',
})
export class BadgeComponent {
  @Input() text = '';
  @Input() theme: 'primary' | 'success' | 'secondary' | 'warning'| 'danger' = 'primary';

  get badgeClass(): string {
    return `text-bg-${this.theme}`;
  }
}

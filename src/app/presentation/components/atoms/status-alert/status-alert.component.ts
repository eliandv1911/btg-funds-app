import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-status-alert',
  standalone: true,
  imports: [NgClass],
  templateUrl: 'status-alert.component.html',
})
export class StatusAlertComponent {
  @Input() message: string | null = null;
  @Input() type: 'success' | 'danger' | 'warning' | 'info' = 'info';

  get alertClass(): string {
    return `alert-${this.type}`;
  }
}

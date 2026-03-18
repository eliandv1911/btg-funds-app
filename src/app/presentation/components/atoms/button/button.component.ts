import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass],
  templateUrl: 'button.component.html',
})
export class ButtonComponent {
  @Input() variant:
    | 'primary'
    | 'outline-primary'
    | 'danger'
    | 'outline-danger'
    | 'secondary'
    | 'outline-secondary' = 'primary';

  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled = false;

  @Output() clicked = new EventEmitter<void>();

  get buttonClass(): string {
    return `btn-${this.variant}`;
  }

  handleClick(): void {
    if (!this.disabled) {
      this.clicked.emit();
    }
  }
}

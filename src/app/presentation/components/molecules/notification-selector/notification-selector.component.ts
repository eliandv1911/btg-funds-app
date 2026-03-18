import { Component, Input } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-notification-selector',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: 'notification-selector.component.html',
})
export class NotificationSelectorComponent {
  @Input({ required: true }) formGroup!: FormGroup;
}

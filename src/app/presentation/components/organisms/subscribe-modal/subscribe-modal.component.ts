import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SubscribeFormComponent } from '../subscribe-form/subscribe-form.component';
import { Fund } from '../../../../domain/models/fund.model';
import { NotificationMethod } from '../../../../domain/models/notification.model';

@Component({
  selector: 'app-subscribe-modal',
  standalone: true,
  imports: [SubscribeFormComponent],
  templateUrl: './subscribe-modal.component.html',
  styleUrls: ['./subscribe-modal.component.css'],
})
export class SubscribeModalComponent {
  @Input() isOpen = false;
  @Input() fund: Fund | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<{
    fund: Fund;
    amount: number;
    notificationMethod: NotificationMethod;
  }>();

  onConfirm(event: { fund: Fund; amount: number; notificationMethod: NotificationMethod }): void {
    this.confirmed.emit(event);
  }
}

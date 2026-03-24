import { Component, Input } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Transaction } from '../../../../domain/models/transaction.model';
import { formatCop } from '../../../../domain/utils/currency.util';
import { BadgeComponent } from '../../atoms/badge/badge.component';

@Component({
  selector: 'app-transaction-item',
  standalone: true,
  imports: [DatePipe, BadgeComponent],
  templateUrl: './transaction-item.component.html',
})
export class TransactionItemComponent {
  @Input({ required: true }) transaction!: Transaction;

  get badgeLabel(): string {
    return this.transaction.type === 'SUBSCRIPTION'
      ? 'Suscripción'
      : 'Cancelación';
  }

  get badgeTheme(): 'primary' | 'danger' {
    return this.transaction.type === 'SUBSCRIPTION'
      ? 'primary'
      : 'danger';
  }

  get formattedAmount(): string {
    return formatCop(this.transaction.amount);
  }
}
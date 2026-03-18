import { Component, Input } from '@angular/core';
import { DatePipe, CurrencyPipe, NgClass } from '@angular/common';
import { Transaction } from '../../../../domain/models/transaction.model';

@Component({
  selector: 'app-transaction-item',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, NgClass],
  templateUrl: './transaction-item.component.html',
})
export class TransactionItemComponent {
  @Input({ required: true }) transaction!: Transaction;

  get badgeClass(): string {
    return this.transaction.type === 'SUBSCRIPTION' ? 'text-bg-primary' : 'text-bg-danger';
  }
}

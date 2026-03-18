import { Component, Input } from '@angular/core';
import { Transaction } from '../../../../domain/models/transaction.model';
import { TransactionItemComponent } from '../../molecules/transaction-item/transaction-item.component';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [TransactionItemComponent],
  templateUrl: './transaction-list.component.html',
})
export class TransactionListComponent {
  @Input() transactions: Transaction[] = [];
}

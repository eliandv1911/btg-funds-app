import { Component, Input } from '@angular/core';
import { formatCop } from '../../../../domain/utils/currency.util';

@Component({
  selector: 'app-balance-card',
  standalone: true,
  templateUrl: 'balance-card.component.html',
})
export class BalanceCardComponent {
  @Input() balance = 0;

  get formattedBalance(): string {
    return formatCop(this.balance);
  }
}

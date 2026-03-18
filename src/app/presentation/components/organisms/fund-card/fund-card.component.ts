import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Fund } from '../../../../domain/models/fund.model';
import { formatCop } from '../../../../domain/utils/currency.util';
import { BadgeComponent } from '../../atoms/badge/badge.component';
import { ButtonComponent } from '../../atoms/button/button.component';

@Component({
  selector: 'app-fund-card',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent],
  templateUrl: 'fund-card.component.html',
})
export class FundCardComponent {
  @Input({ required: true }) fund!: Fund;
  @Input() subscribed = false;
  @Input() subscribedAmount = 0;

  @Output() subscribe = new EventEmitter<Fund>();
  @Output() cancel = new EventEmitter<number>();

  formatCurrency(value: number): string {
    return formatCop(value);
  }
}

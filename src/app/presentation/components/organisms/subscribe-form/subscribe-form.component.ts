import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { NotificationSelectorComponent } from '../../molecules/notification-selector/notification-selector.component';
import { ButtonComponent } from '../../atoms/button/button.component';
import { Fund } from '../../../../domain/models/fund.model';
import { NotificationMethod } from '../../../../domain/models/notification.model';
import { formatCop } from '../../../../domain/utils/currency.util';

@Component({
  selector: 'app-subscribe-form',
  standalone: true,
  imports: [ReactiveFormsModule, NotificationSelectorComponent, ButtonComponent],
  templateUrl: './subscribe-form.component.html',
})
export class SubscribeFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() fund: Fund | null = null;

  @Output() confirmed = new EventEmitter<{
    fund: Fund;
    amount: number;
    notificationMethod: NotificationMethod;
  }>();

  @Output() close = new EventEmitter<void>();

  readonly form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(1)]],
    notificationMethod: ['EMAIL' as NotificationMethod, Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fund'] && this.fund) {
      this.form.reset({
        amount: this.fund.minAmount,
        notificationMethod: 'EMAIL',
      });

      this.form.controls.amount.setValidators([
        Validators.required,
        Validators.min(this.fund.minAmount),
      ]);

      this.form.controls.amount.updateValueAndValidity();
    }
  }

  submit(): void {
    if (!this.fund) return;

    this.form.markAllAsTouched();

    if (this.form.invalid) return;

    this.confirmed.emit({
      fund: this.fund,
      amount: this.form.controls.amount.value,
      notificationMethod: this.form.controls.notificationMethod.value,
    });
  }

  formatCurrency(value: number): string {
    return formatCop(value);
  }
}

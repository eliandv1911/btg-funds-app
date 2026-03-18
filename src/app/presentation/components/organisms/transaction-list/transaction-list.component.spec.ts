import { render, screen } from '@testing-library/angular';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';

import { TransactionListComponent } from './transaction-list.component';
import { Transaction } from '../../../../domain/models/transaction.model';

registerLocaleData(localeEsCo);

describe('TransactionListComponent', () => {
  const transactions: Transaction[] = [
    {
      id: '1',
      fundId: 1,
      fundName: 'Fondo 1',
      amount: 100000,
      type: 'SUBSCRIPTION',
      createdAt: '2026-03-17T10:00:00.000Z',
      notificationMethod: 'EMAIL',
      message: 'Suscripcion realizada',
    },
    {
      id: '2',
      fundId: 1,
      fundName: 'Fondo 1',
      amount: 100000,
      type: 'CANCELLATION',
      createdAt: '2026-03-17T11:00:00.000Z',
      message: 'Cancelacion realizada',
    },
  ];

  it('should render one item per transaction', async () => {
    await render('<app-transaction-list [transactions]="transactions" />', {
      imports: [TransactionListComponent],
      componentProperties: { transactions },
    });

    expect(screen.getAllByText('Fondo 1')).toHaveLength(2);
  });
});

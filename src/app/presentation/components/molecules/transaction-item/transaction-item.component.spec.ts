import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { render, screen } from '@testing-library/angular';

import { TransactionItemComponent } from './transaction-item.component';
import { Transaction } from '../../../../domain/models/transaction.model';

registerLocaleData(localeEsCo);

describe('TransactionItemComponent', () => {
  const mockTransaction: Transaction = {
    id: '1',
    fundId: 1,
    fundName: 'FPV_TEST',
    amount: 120000,
    type: 'SUBSCRIPTION',
    createdAt: '2026-03-17T10:00:00.000Z',
    notificationMethod: 'EMAIL',
    message: 'Operacion realizada',
  };

  it('should render transaction details', async () => {
    await render('<app-transaction-item [transaction]="transaction" />', {
      imports: [TransactionItemComponent],
      componentProperties: { transaction: mockTransaction },
    });

    expect(screen.getByText('FPV_TEST')).toBeTruthy();
    expect(screen.getByText(/EMAIL/)).toBeTruthy();
    expect(screen.getByText('Operacion realizada')).toBeTruthy();
    expect(screen.getByText(/Suscripci/).className).toContain('text-bg-primary');
  });

  it('should use danger badge class for cancellation transactions', async () => {
    await render('<app-transaction-item [transaction]="transaction" />', {
      imports: [TransactionItemComponent],
      componentProperties: {
        transaction: { ...mockTransaction, type: 'CANCELLATION' as const },
      },
    });

    expect(screen.getByText(/Cancelaci/).className).toContain('text-bg-danger');
  });
});

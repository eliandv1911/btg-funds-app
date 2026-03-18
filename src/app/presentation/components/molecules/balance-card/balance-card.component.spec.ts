import { render, screen } from '@testing-library/angular';

import { BalanceCardComponent } from './balance-card.component';

describe('BalanceCardComponent', () => {
  it('should render the available balance', async () => {
    await render('<app-balance-card [balance]="balance" />', {
      imports: [BalanceCardComponent],
      componentProperties: { balance: 500000 },
    });

    expect(screen.getByText('Saldo disponible')).toBeTruthy();
    expect(screen.getByText(/500\.000/)).toBeTruthy();
  });
});

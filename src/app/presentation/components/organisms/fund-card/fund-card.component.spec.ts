import { render, screen, fireEvent } from '@testing-library/angular';
import { vi } from 'vitest';

import { FundCardComponent } from './fund-card.component';
import { Fund } from '../../../../domain/models/fund.model';

describe('FundCardComponent', () => {
  const mockFund: Fund = {
    id: 1,
    name: 'FPV_BTG_PACTUAL_RECAUDADORA',
    minAmount: 75000,
    category: 'FPV',
  };

  it('should render fund information', async () => {
    await render('<app-fund-card [fund]="fund" />', {
      imports: [FundCardComponent],
      componentProperties: { fund: mockFund },
    });

    expect(screen.getByText(mockFund.name)).toBeTruthy();
    expect(screen.getByText(mockFund.category)).toBeTruthy();
    expect(screen.getByText(/75\.000/)).toBeTruthy();
  });

  it('should emit subscribe with the selected fund', async () => {
    const handleSubscribe = vi.fn();

    await render('<app-fund-card [fund]="fund" (subscribe)="handleSubscribe($event)" />', {
      imports: [FundCardComponent],
      componentProperties: {
        fund: mockFund,
        handleSubscribe,
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /Suscribirse/i }));

    expect(handleSubscribe).toHaveBeenCalledWith(mockFund);
  });

  it('should emit cancel with fund id when subscribed', async () => {
    const handleCancel = vi.fn();

    await render(
      '<app-fund-card [fund]="fund" [subscribed]="true" (cancel)="handleCancel($event)" />',
      {
        imports: [FundCardComponent],
        componentProperties: {
          fund: mockFund,
          handleCancel,
        },
      },
    );

    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

    expect(handleCancel).toHaveBeenCalledWith(mockFund.id);
  });
});

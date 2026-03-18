import { render, screen } from '@testing-library/angular';
import { vi } from 'vitest';

import { SubscribeModalComponent } from './subscribe-modal.component';
import { Fund } from '../../../../domain/models/fund.model';

describe('SubscribeModalComponent', () => {
  const mockFund: Fund = {
    id: 1,
    name: 'FPV_BTG_PACTUAL_RECAUDADORA',
    minAmount: 75000,
    category: 'FPV',
  };

  it('should not render modal when it is closed', async () => {
    await render('<app-subscribe-modal [isOpen]="false" [fund]="fund" />', {
      imports: [SubscribeModalComponent],
      componentProperties: { fund: mockFund },
    });

    expect(screen.queryByText(/Suscribirse al fondo/i)).toBeNull();
  });

  it('should render subscribe form when open and fund is defined', async () => {
    await render('<app-subscribe-modal [isOpen]="true" [fund]="fund" />', {
      imports: [SubscribeModalComponent],
      componentProperties: { fund: mockFund },
    });

    expect(screen.getByText(/Suscribirse al fondo/i)).toBeTruthy();
    expect(screen.getByText(mockFund.name)).toBeTruthy();
  });

  it('should re-emit confirmed events', async () => {
    const { fixture } = await render(SubscribeModalComponent, {
      componentProperties: {
        fund: mockFund,
      },
    });
    const emitSpy = vi.spyOn(fixture.componentInstance.confirmed, 'emit');

    fixture.componentInstance.onConfirm({
      fund: mockFund,
      amount: 80000,
      notificationMethod: 'SMS',
    });

    expect(emitSpy).toHaveBeenCalledWith({
      fund: mockFund,
      amount: 80000,
      notificationMethod: 'SMS',
    });
  });
});

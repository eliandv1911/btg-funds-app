import { render, screen, fireEvent } from '@testing-library/angular';
import { vi } from 'vitest';

import { SubscribeFormComponent } from './subscribe-form.component';
import { Fund } from '../../../../domain/models/fund.model';

describe('SubscribeFormComponent', () => {
  const mockFund: Fund = {
    id: 1,
    name: 'FPV_BTG_PACTUAL_RECAUDADORA',
    minAmount: 75000,
    category: 'FPV',
  };

  it('should initialize form with fund minimum amount', async () => {
    await render('<app-subscribe-form [fund]="fund" />', {
      imports: [SubscribeFormComponent],
      componentProperties: { fund: mockFund },
    });

    const amountInput = screen.getByLabelText(/Monto a invertir/i) as HTMLInputElement;
    const emailOption = screen.getByLabelText('Email') as HTMLInputElement;

    expect(amountInput.value).toBe(String(mockFund.minAmount));
    expect(emailOption.checked).toBe(true);
  });

  it('should mark form invalid when amount is below minimum', async () => {
    await render(SubscribeFormComponent, {
      componentProperties: { fund: mockFund },
    });

    const amountInput = screen.getByLabelText(/Monto a invertir/i) as HTMLInputElement;
    fireEvent.input(amountInput, { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar suscripci/i }));

    expect(screen.getByText(/El monto debe ser mayor o igual/i)).toBeTruthy();
  });

  it('should emit confirmed event when form is valid', async () => {
    const handleConfirmed = vi.fn();

    await render(
      '<app-subscribe-form [fund]="fund" (confirmed)="handleConfirmed($event)" />',
      {
        imports: [SubscribeFormComponent],
        componentProperties: { fund: mockFund, handleConfirmed },
      },
    );

    const amountInput = screen.getByLabelText(/Monto a invertir/i) as HTMLInputElement;
    const smsOption = screen.getByLabelText('SMS') as HTMLInputElement;

    fireEvent.input(amountInput, { target: { value: '80000' } });
    fireEvent.click(smsOption);
    fireEvent.click(screen.getByRole('button', { name: /Confirmar suscripci/i }));

    expect(handleConfirmed).toHaveBeenCalledWith({
      fund: mockFund,
      amount: 80000,
      notificationMethod: 'SMS',
    });
  });

  it('should not emit confirmed event when form is invalid', async () => {
    const handleConfirmed = vi.fn();

    await render(
      '<app-subscribe-form [fund]="fund" (confirmed)="handleConfirmed($event)" />',
      {
        imports: [SubscribeFormComponent],
        componentProperties: { fund: mockFund, handleConfirmed },
      },
    );

    const amountInput = screen.getByLabelText(/Monto a invertir/i) as HTMLInputElement;
    fireEvent.input(amountInput, { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar suscripci/i }));

    expect(handleConfirmed).not.toHaveBeenCalled();
  });

  it('should update validators when fund input changes', async () => {
    const { fixture } = await render(SubscribeFormComponent, {
      componentProperties: { fund: mockFund },
    });

    const newFund: Fund = {
      ...mockFund,
      id: 2,
      minAmount: 150000,
    };

    fixture.componentRef.setInput('fund', newFund);
    fixture.detectChanges();

    const amountInput = screen.getByLabelText(/Monto a invertir/i) as HTMLInputElement;
    fireEvent.input(amountInput, { target: { value: '149999' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar suscripci/i }));

    expect(screen.getByText(/El monto debe ser mayor o igual/i)).toBeTruthy();
  });
});

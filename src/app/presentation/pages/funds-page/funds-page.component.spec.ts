import { render, screen } from '@testing-library/angular';
import { vi } from 'vitest';

import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { MOCK_FUNDS } from '../../../domain/constants/initial-data';
import { FundsPageComponent } from './funds-page.component';

describe('FundsPageComponent', () => {
  const createFacadeMock = () => ({
    loadFunds: vi.fn(),
    clearMessages: vi.fn(),
    subscribeToFund: vi.fn(),
    cancelSubscription: vi.fn(),
    resetPortfolio: vi.fn(),
    balance: () => 500000,
    funds: () => MOCK_FUNDS,
    subscriptions: () => [],
    transactions: () => [],
    loading: () => false,
    error: () => null,
    successMessage: () => null,
    isSubscribed: vi.fn().mockReturnValue(false),
    getSubscriptionAmount: vi.fn().mockReturnValue(0),
  });

  let facadeMock: ReturnType<typeof createFacadeMock>;

  beforeEach(() => {
    facadeMock = createFacadeMock();
  });

  it('should load funds on init', async () => {
    await render(FundsPageComponent, {
      providers: [{ provide: PortfolioFacade, useValue: facadeMock }],
    });

    expect(facadeMock.loadFunds).toHaveBeenCalled();
  });

  it('should render one fund card per available fund', async () => {
    await render(FundsPageComponent, {
      providers: [{ provide: PortfolioFacade, useValue: facadeMock }],
    });

    expect(screen.getAllByRole('button', { name: /Suscribirse/i })).toHaveLength(MOCK_FUNDS.length);
  });

  it('should open subscribe modal when selecting a fund', async () => {
    const { fixture } = await render(FundsPageComponent, {
      providers: [{ provide: PortfolioFacade, useValue: facadeMock }],
    });

    fixture.componentInstance.openSubscribeModal(MOCK_FUNDS[0]);
    fixture.detectChanges();

    expect(facadeMock.clearMessages).toHaveBeenCalled();
    expect(screen.getByText(/Suscribirse al fondo/i)).toBeTruthy();
  });

  it('should close subscribe modal after successful subscription', async () => {
    facadeMock.subscribeToFund.mockReturnValue(true);

    const { fixture } = await render(FundsPageComponent, {
      providers: [{ provide: PortfolioFacade, useValue: facadeMock }],
    });

    fixture.componentInstance.isSubscribeModalOpen.set(true);
    fixture.componentInstance.selectedFund.set(MOCK_FUNDS[0]);
    fixture.detectChanges();

    fixture.componentInstance.confirmSubscription({
      fund: MOCK_FUNDS[0],
      amount: 80000,
      notificationMethod: 'EMAIL',
    });
    fixture.detectChanges();

    expect(facadeMock.subscribeToFund).toHaveBeenCalledWith(MOCK_FUNDS[0], 'EMAIL', 80000);
    expect(screen.queryByText(/Suscribirse al fondo/i)).toBeNull();
  });
});

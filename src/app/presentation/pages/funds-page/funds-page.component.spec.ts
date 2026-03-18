import { of } from 'rxjs';
import { render, screen } from '@testing-library/angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FundsPageComponent } from './funds-page.component';
import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { PortfolioQuery } from '../../../application/queries/portfolio.query';
import { MOCK_FUNDS } from '../../../domain/constants/initial-data';

describe('FundsPageComponent', () => {
  const createFacadeMock = () => ({
    loadFunds: vi.fn(),
    clearMessages: vi.fn(),
    subscribeToFund: vi.fn(),
    cancelSubscription: vi.fn(),
    resetPortfolio: vi.fn(),
  });

  const createQueryMock = () => ({
    balance$: of(500000),
    funds$: of(MOCK_FUNDS),
    subscriptions$: of([]),
    transactions$: of([]),
    loading$: of(false),
    error$: of(null),
    successMessage$: of(null),
    getFundById$: vi.fn((fundId: number) =>
      of(MOCK_FUNDS.find((fund) => fund.id === fundId)),
    ),
    getSubscriptionAmount$: vi.fn((fundId: number) =>
      of(fundId === MOCK_FUNDS[0].id ? 75000 : 0),
    ),
    getSubscriptionByFundId$: vi.fn(() => of(undefined)),
    getTransactionsByFundId$: vi.fn(() => of([])),
    isSubscribed$: vi.fn(() => of(false)),
  });

  let facadeMock: ReturnType<typeof createFacadeMock>;
  let queryMock: ReturnType<typeof createQueryMock>;

  beforeEach(() => {
    facadeMock = createFacadeMock();
    queryMock = createQueryMock();
  });

  it('should load funds on init', async () => {
    await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    expect(facadeMock.loadFunds).toHaveBeenCalledTimes(1);
  });

  it('should render one fund card per available fund', async () => {
    await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    expect(
      screen.getAllByRole('button', { name: /suscribirse/i }),
    ).toHaveLength(MOCK_FUNDS.length);
  });

  it('should open subscribe modal when selecting a fund', async () => {
    const { fixture } = await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    fixture.componentInstance.openSubscribeModal(MOCK_FUNDS[0]);

    expect(facadeMock.clearMessages).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.isSubscribeModalOpen).toBe(true);
    expect(fixture.componentInstance.selectedFund).toEqual(MOCK_FUNDS[0]);
  });

  it('should close subscribe modal after confirming subscription', async () => {
    facadeMock.subscribeToFund.mockReturnValue(true);

    const { fixture } = await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    fixture.componentInstance.openSubscribeModal(MOCK_FUNDS[0]);

    fixture.componentInstance.confirmSubscription({
      fund: MOCK_FUNDS[0],
      amount: 80000,
      notificationMethod: 'EMAIL',
    });

    expect(facadeMock.subscribeToFund).toHaveBeenCalledWith(
      MOCK_FUNDS[0],
      'EMAIL',
      80000,
    );
    expect(fixture.componentInstance.isSubscribeModalOpen).toBe(false);
    expect(fixture.componentInstance.selectedFund).toBeNull();
  });

  it('should open cancel confirmation dialog', async () => {
    const { fixture } = await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    fixture.componentInstance.openCancelConfirmation(MOCK_FUNDS[0].id);

    expect(facadeMock.clearMessages).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.isCancelDialogOpen).toBe(true);
    expect(fixture.componentInstance.fundIdPendingCancellation).toBe(
      MOCK_FUNDS[0].id,
    );
    expect(queryMock.getFundById$).toHaveBeenCalledWith(MOCK_FUNDS[0].id);
    expect(queryMock.getSubscriptionAmount$).toHaveBeenCalledWith(
      MOCK_FUNDS[0].id,
    );
    expect(fixture.componentInstance.cancelDialogMessage).toContain(
      MOCK_FUNDS[0].name,
    );
  });

  it('should confirm cancellation and close dialog when successful', async () => {
    facadeMock.cancelSubscription.mockReturnValue(true);

    const { fixture } = await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    fixture.componentInstance.openCancelConfirmation(MOCK_FUNDS[0].id);
    fixture.componentInstance.confirmCancellation();

    expect(facadeMock.cancelSubscription).toHaveBeenCalledWith(MOCK_FUNDS[0].id);
    expect(fixture.componentInstance.isCancelDialogOpen).toBe(false);
    expect(fixture.componentInstance.fundIdPendingCancellation).toBeNull();
    expect(fixture.componentInstance.cancelDialogMessage).toBe('');
  });

  it('should reset portfolio and close dialogs', async () => {
    const { fixture } = await render(FundsPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: facadeMock },
        { provide: PortfolioQuery, useValue: queryMock },
      ],
    });

    fixture.componentInstance.openSubscribeModal(MOCK_FUNDS[0]);
    fixture.componentInstance.openCancelConfirmation(MOCK_FUNDS[1].id);

    fixture.componentInstance.resetPortfolio();

    expect(facadeMock.resetPortfolio).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.isSubscribeModalOpen).toBe(false);
    expect(fixture.componentInstance.selectedFund).toBeNull();
    expect(fixture.componentInstance.isCancelDialogOpen).toBe(false);
    expect(fixture.componentInstance.fundIdPendingCancellation).toBeNull();
    expect(fixture.componentInstance.cancelDialogMessage).toBe('');
  });
});
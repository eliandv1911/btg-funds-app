import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Mock, vi } from 'vitest';

import { PortfolioFacade } from './portfolio.facade';
import { FundsApiService } from '../../infrastructure/services/funds-api.service';
import { PortfolioStorageService } from '../../infrastructure/services/portfolio-storage.service';
import { MOCK_FUNDS, INITIAL_BALANCE } from '../../domain/constants/initial-data';

type PortfolioStorageServiceMock = {
  save: Mock;
  load: Mock;
  clear: Mock;
};

const createStorageServiceMock = (): PortfolioStorageServiceMock => ({
  save: vi.fn(),
  load: vi.fn(),
  clear: vi.fn(),
});

describe('PortfolioFacade', () => {
  let facade: PortfolioFacade;
  let storageServiceSpy: PortfolioStorageServiceMock;

  beforeEach(() => {
    storageServiceSpy = createStorageServiceMock();
    storageServiceSpy.load.mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [
        PortfolioFacade,
        {
          provide: FundsApiService,
          useValue: {
            getFunds: () => of(MOCK_FUNDS),
          },
        },
        {
          provide: PortfolioStorageService,
          useValue: storageServiceSpy,
        },
      ],
    });

    facade = TestBed.inject(PortfolioFacade);
  });

  it('should load funds', () => {
    facade.loadFunds();

    expect(facade.funds().length).toBe(MOCK_FUNDS.length);
    expect(facade.loading()).toBe(false);
    expect(facade.error()).toBeNull();
  });

  it('should subscribe successfully and decrease balance', () => {
    facade.loadFunds();

    const fund = MOCK_FUNDS[0];
    const success = facade.subscribeToFund(fund, 'EMAIL');

    expect(success).toBe(true);
    expect(facade.balance()).toBe(INITIAL_BALANCE - fund.minAmount);
    expect(facade.transactions().length).toBe(1);
    expect(facade.transactions()[0].type).toBe('SUBSCRIPTION');
    expect(facade.isSubscribed(fund.id)).toBe(true);
  });

  it('should not subscribe when amount is lower than fund minimum', () => {
    facade.loadFunds();

    const fund = MOCK_FUNDS[1];
    const success = facade.subscribeToFund(fund, 'SMS', fund.minAmount - 1);

    expect(success).toBe(false);
    expect(facade.error()).toContain('El monto');
    expect(facade.transactions().length).toBe(0);
  });

  it('should not subscribe when balance is insufficient', () => {
    facade.loadFunds();

    facade.subscribeToFund(MOCK_FUNDS[3], 'EMAIL');
    facade.subscribeToFund(MOCK_FUNDS[1], 'EMAIL');

    const success = facade.subscribeToFund(MOCK_FUNDS[3], 'SMS');

    expect(success).toBe(false);
    expect(facade.error()).toContain('No tiene saldo disponible');
  });

  it('should cancel a subscription and restore balance', () => {
    facade.loadFunds();

    const fund = MOCK_FUNDS[2];
    facade.subscribeToFund(fund, 'SMS');

    const success = facade.cancelSubscription(fund.id);

    expect(success).toBe(true);
    expect(facade.isSubscribed(fund.id)).toBe(false);
    expect(facade.balance()).toBe(INITIAL_BALANCE);
    expect(facade.transactions()[0].type).toBe('CANCELLATION');
  });

  it('should return false when canceling a non-existing subscription', () => {
    facade.loadFunds();

    const success = facade.cancelSubscription(999);

    expect(success).toBe(false);
    expect(facade.error()).toContain('No existe una suscripci');
  });

  it('should reset portfolio', () => {
    facade.loadFunds();
    facade.subscribeToFund(MOCK_FUNDS[0], 'EMAIL');

    facade.resetPortfolio();

    expect(storageServiceSpy.clear).toHaveBeenCalled();
    expect(facade.balance()).toBe(INITIAL_BALANCE);
    expect(facade.subscriptions().length).toBe(0);
    expect(facade.transactions().length).toBe(0);
    expect(facade.funds().length).toBe(MOCK_FUNDS.length);
  });
});

describe('PortfolioFacade restore state', () => {
  it('should restore persisted state on initialization', () => {
    const storageServiceSpy = createStorageServiceMock();

    storageServiceSpy.load.mockReturnValue({
      balance: 320000,
      funds: MOCK_FUNDS,
      subscriptions: [
        {
          fundId: MOCK_FUNDS[0].id,
          fundName: MOCK_FUNDS[0].name,
          amount: MOCK_FUNDS[0].minAmount,
          subscribedAt: new Date().toISOString(),
        },
      ],
      transactions: [],
      loading: false,
      error: null,
      successMessage: null,
    });

    TestBed.configureTestingModule({
      providers: [
        PortfolioFacade,
        {
          provide: FundsApiService,
          useValue: {
            getFunds: () => of(MOCK_FUNDS),
          },
        },
        {
          provide: PortfolioStorageService,
          useValue: storageServiceSpy,
        },
      ],
    });

    const facade = TestBed.inject(PortfolioFacade);

    expect(facade.balance()).toBe(320000);
    expect(facade.funds().length).toBe(MOCK_FUNDS.length);
    expect(facade.subscriptions().length).toBe(1);
  });
});

import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PortfolioFacade } from './portfolio.facade';
import { FundsApiService } from '../../infrastructure/services/funds-api.service';
import { PortfolioStorageService } from '../../infrastructure/services/portfolio-storage.service';
import { PortfolioStore } from '../store/portfolio.store';

import { MOCK_FUNDS, INITIAL_BALANCE } from '../../domain/constants/initial-data';
import { PortfolioState } from '../../domain/models/portfolio-state.model';

type PortfolioStorageServiceMock = {
  save: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  clear: ReturnType<typeof vi.fn>;
};

type FundsApiServiceMock = {
  getFunds: ReturnType<typeof vi.fn>;
};

const createInitialState = (): PortfolioState => ({
  balance: INITIAL_BALANCE,
  funds: [],
  subscriptions: [],
  transactions: [],
  loading: false,
  error: null,
  successMessage: null,
});

const createStorageServiceMock = (): PortfolioStorageServiceMock => ({
  save: vi.fn(),
  load: vi.fn(),
  clear: vi.fn(),
});

class PortfolioStoreMock {
  private readonly subject = new BehaviorSubject<PortfolioState>(createInitialState());

  readonly state$ = this.subject.asObservable();

  get snapshot(): PortfolioState {
    return this.subject.getValue();
  }

  patchState(partialState: Partial<PortfolioState>): void {
    this.subject.next({
      ...this.snapshot,
      ...partialState,
    });
  }

  setState(state: PortfolioState): void {
    this.subject.next(state);
  }

  reset(): void {
    this.subject.next(createInitialState());
  }
}

const setup = (persistedState: Partial<PortfolioState> | null = null) => {
  const storageServiceSpy = createStorageServiceMock();
  const storeMock = new PortfolioStoreMock();

  const fundsApiSpy: FundsApiServiceMock = {
    getFunds: vi.fn(() => of(MOCK_FUNDS)),
  };

  storageServiceSpy.load.mockReturnValue(
    persistedState
      ? {
        ...createInitialState(),
        ...persistedState,
        loading: false,
        error: null,
        successMessage: null,
      }
      : null,
  );

  TestBed.configureTestingModule({
    providers: [
      PortfolioFacade,
      {
        provide: FundsApiService,
        useValue: fundsApiSpy,
      },
      {
        provide: PortfolioStorageService,
        useValue: storageServiceSpy,
      },
      {
        provide: PortfolioStore,
        useValue: storeMock,
      },
    ],
  });

  const facade = TestBed.inject(PortfolioFacade);

  return {
    facade,
    storeMock,
    storageServiceSpy,
    fundsApiSpy,
  };
};

describe('PortfolioFacade', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  it('should load funds', () => {
    const { facade, storeMock, fundsApiSpy } = setup();

    facade.loadFunds();

    expect(fundsApiSpy.getFunds).toHaveBeenCalledTimes(1);
    expect(storeMock.snapshot.funds).toHaveLength(MOCK_FUNDS.length);
    expect(storeMock.snapshot.loading).toBe(false);
    expect(storeMock.snapshot.error).toBeNull();
  });

  it('should not call api again when funds are already loaded', () => {
    const { facade, fundsApiSpy } = setup();

    facade.loadFunds();
    facade.loadFunds();

    expect(fundsApiSpy.getFunds).toHaveBeenCalledTimes(1);
  });

  it('should subscribe successfully and decrease balance', () => {
    const { facade, storeMock } = setup();

    facade.loadFunds();

    const fund = MOCK_FUNDS[0];
    const success = facade.subscribeToFund(fund, 'EMAIL');

    expect(success).toBe(true);
    expect(storeMock.snapshot.balance).toBe(INITIAL_BALANCE - fund.minAmount);
    expect(storeMock.snapshot.transactions).toHaveLength(1);
    expect(storeMock.snapshot.transactions[0].type).toBe('SUBSCRIPTION');
    expect(storeMock.snapshot.subscriptions).toHaveLength(1);
    expect(storeMock.snapshot.subscriptions[0].fundId).toBe(fund.id);
  });

  it('should not subscribe when amount is lower than fund minimum', () => {
    const { facade, storeMock } = setup();

    facade.loadFunds();

    const fund = MOCK_FUNDS[1];
    const success = facade.subscribeToFund(fund, 'SMS', fund.minAmount - 1);

    expect(success).toBe(false);
    expect(storeMock.snapshot.error).toContain('El monto mínimo');
    expect(storeMock.snapshot.transactions).toHaveLength(0);
  });

  it('should not subscribe when balance is insufficient', () => {
    const { facade, storeMock } = setup();

    facade.loadFunds();

    facade.subscribeToFund(MOCK_FUNDS[3], 'EMAIL');
    facade.subscribeToFund(MOCK_FUNDS[1], 'EMAIL');

    const success = facade.subscribeToFund(MOCK_FUNDS[3], 'SMS');

    expect(success).toBe(false);
    expect(storeMock.snapshot.error).toContain('No tiene saldo disponible');
  });

  it('should cancel a subscription and restore balance', () => {
    const { facade, storeMock } = setup();

    facade.loadFunds();

    const fund = MOCK_FUNDS[2];
    facade.subscribeToFund(fund, 'SMS');

    const success = facade.cancelSubscription(fund.id);

    expect(success).toBe(true);
    expect(storeMock.snapshot.subscriptions).toHaveLength(0);
    expect(storeMock.snapshot.balance).toBe(INITIAL_BALANCE);
    expect(storeMock.snapshot.transactions[0].type).toBe('CANCELLATION');
  });

  it('should return false when canceling a non-existing subscription', () => {
    const { facade, storeMock } = setup();

    facade.loadFunds();

    const success = facade.cancelSubscription(999);

    expect(success).toBe(false);
    expect(storeMock.snapshot.error).toContain('No existe una suscripción activa');
  });

  it('should reset portfolio', () => {
    const { facade, storeMock, storageServiceSpy, fundsApiSpy } = setup();

    facade.loadFunds();
    facade.subscribeToFund(MOCK_FUNDS[0], 'EMAIL');

    facade.resetPortfolio();

    expect(storageServiceSpy.clear).toHaveBeenCalledTimes(1);
    expect(fundsApiSpy.getFunds).toHaveBeenCalledTimes(2);
    expect(storeMock.snapshot.balance).toBe(INITIAL_BALANCE);
    expect(storeMock.snapshot.subscriptions).toHaveLength(0);
    expect(storeMock.snapshot.transactions).toHaveLength(0);
    expect(storeMock.snapshot.funds).toHaveLength(MOCK_FUNDS.length);
  });

  it('should persist sanitized state on changes', () => {
    const { facade, storageServiceSpy } = setup();

    facade.loadFunds();
    facade.subscribeToFund(MOCK_FUNDS[0], 'EMAIL');

    expect(storageServiceSpy.save).toHaveBeenCalled();

    const lastCallArg =
      storageServiceSpy.save.mock.calls[storageServiceSpy.save.mock.calls.length - 1][0];

    expect(lastCallArg.loading).toBe(false);
    expect(lastCallArg.error).toBeNull();
    expect(lastCallArg.successMessage).toBeNull();
  });
});

describe('PortfolioFacade restore state', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  it('should restore persisted state on initialization', () => {
    const { facade, storeMock } = setup({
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
    });

    expect(facade).toBeTruthy();
    expect(storeMock.snapshot.balance).toBe(320000);
    expect(storeMock.snapshot.funds).toHaveLength(MOCK_FUNDS.length);
    expect(storeMock.snapshot.subscriptions).toHaveLength(1);
  });
});
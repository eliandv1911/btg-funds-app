import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { PortfolioQuery } from './portfolio.query';
import { PortfolioStore } from '../store/portfolio.store';

import { INITIAL_BALANCE, MOCK_FUNDS } from '../../domain/constants/initial-data';
import { PortfolioState } from '../../domain/models/portfolio-state.model';

const createInitialState = (): PortfolioState => ({
    balance: INITIAL_BALANCE,
    funds: [],
    subscriptions: [],
    transactions: [],
    loading: false,
    error: null,
    successMessage: null,
});

class PortfolioStoreMock {
    private readonly subject = new BehaviorSubject<PortfolioState>(createInitialState());

    readonly state$ = this.subject.asObservable();

    select<T>(selector: (state: PortfolioState) => T): Observable<T> {
        return this.state$.pipe(map(selector));
    }

    setState(state: PortfolioState): void {
        this.subject.next(state);
    }

    patchState(partialState: Partial<PortfolioState>): void {
        this.subject.next({
            ...this.subject.getValue(),
            ...partialState,
        });
    }

    get snapshot(): PortfolioState {
        return this.subject.getValue();
    }
}

describe('PortfolioQuery', () => {
    let query: PortfolioQuery;
    let storeMock: PortfolioStoreMock;

    beforeEach(() => {
        storeMock = new PortfolioStoreMock();

        TestBed.configureTestingModule({
            providers: [
                PortfolioQuery,
                {
                    provide: PortfolioStore,
                    useValue: storeMock,
                },
            ],
        });

        query = TestBed.inject(PortfolioQuery);
    });

    afterEach(() => {
        TestBed.resetTestingModule();
    });

    it('should expose the whole state$', async () => {
        const state = {
            ...createInitialState(),
            balance: 320000,
            funds: MOCK_FUNDS,
        };

        storeMock.setState(state);

        const result = await firstValueFrom(query.state$);

        expect(result).toEqual(state);
    });

    it('should return balance$', async () => {
        storeMock.patchState({ balance: 420000 });

        const result = await firstValueFrom(query.balance$);

        expect(result).toBe(420000);
    });

    it('should return funds$', async () => {
        storeMock.patchState({ funds: MOCK_FUNDS });

        const result = await firstValueFrom(query.funds$);

        expect(result).toEqual(MOCK_FUNDS);
        expect(result).toHaveLength(MOCK_FUNDS.length);
    });

    it('should return subscriptions$', async () => {
        const subscriptions = [
            {
                fundId: MOCK_FUNDS[0].id,
                fundName: MOCK_FUNDS[0].name,
                amount: MOCK_FUNDS[0].minAmount,
                subscribedAt: new Date().toISOString(),
            },
        ];

        storeMock.patchState({ subscriptions });

        const result = await firstValueFrom(query.subscriptions$);

        expect(result).toEqual(subscriptions);
        expect(result).toHaveLength(1);
    });

    it('should return transactions$', async () => {
        const transactions = [
            {
                id: 'tx-1',
                fundId: MOCK_FUNDS[0].id,
                fundName: MOCK_FUNDS[0].name,
                amount: MOCK_FUNDS[0].minAmount,
                type: 'SUBSCRIPTION' as const,
                createdAt: new Date().toISOString(),
                notificationMethod: 'EMAIL' as const,
                message: 'Suscripción realizada.',
            },
        ];

        storeMock.patchState({ transactions });

        const result = await firstValueFrom(query.transactions$);

        expect(result).toEqual(transactions);
        expect(result).toHaveLength(1);
    });

    it('should return loading$', async () => {
        storeMock.patchState({ loading: true });

        const result = await firstValueFrom(query.loading$);

        expect(result).toBe(true);
    });

    it('should return error$', async () => {
        storeMock.patchState({ error: 'No fue posible cargar los fondos.' });

        const result = await firstValueFrom(query.error$);

        expect(result).toBe('No fue posible cargar los fondos.');
    });

    it('should return successMessage$', async () => {
        storeMock.patchState({ successMessage: 'Operación exitosa.' });

        const result = await firstValueFrom(query.successMessage$);

        expect(result).toBe('Operación exitosa.');
    });

    it('should return true from isSubscribed$ when fund is subscribed', async () => {
        storeMock.patchState({
            subscriptions: [
                {
                    fundId: MOCK_FUNDS[0].id,
                    fundName: MOCK_FUNDS[0].name,
                    amount: MOCK_FUNDS[0].minAmount,
                    subscribedAt: new Date().toISOString(),
                },
            ],
        });

        const result = await firstValueFrom(query.isSubscribed$(MOCK_FUNDS[0].id));

        expect(result).toBe(true);
    });

    it('should return false from isSubscribed$ when fund is not subscribed', async () => {
        storeMock.patchState({ subscriptions: [] });

        const result = await firstValueFrom(query.isSubscribed$(MOCK_FUNDS[0].id));

        expect(result).toBe(false);
    });

    it('should return subscription amount from getSubscriptionAmount$', async () => {
        storeMock.patchState({
            subscriptions: [
                {
                    fundId: MOCK_FUNDS[1].id,
                    fundName: MOCK_FUNDS[1].name,
                    amount: 150000,
                    subscribedAt: new Date().toISOString(),
                },
            ],
        });

        const result = await firstValueFrom(
            query.getSubscriptionAmount$(MOCK_FUNDS[1].id),
        );

        expect(result).toBe(150000);
    });

    it('should return 0 from getSubscriptionAmount$ when subscription does not exist', async () => {
        storeMock.patchState({ subscriptions: [] });

        const result = await firstValueFrom(
            query.getSubscriptionAmount$(MOCK_FUNDS[1].id),
        );

        expect(result).toBe(0);
    });

    it('should return a fund from getFundById$', async () => {
        storeMock.patchState({ funds: MOCK_FUNDS });

        const result = await firstValueFrom(query.getFundById$(MOCK_FUNDS[2].id));

        expect(result).toEqual(MOCK_FUNDS[2]);
    });

    it('should return undefined from getFundById$ when fund does not exist', async () => {
        storeMock.patchState({ funds: MOCK_FUNDS });

        const result = await firstValueFrom(query.getFundById$(999));

        expect(result).toBeUndefined();
    });

    it('should return a subscription from getSubscriptionByFundId$', async () => {
        const subscription = {
            fundId: MOCK_FUNDS[3].id,
            fundName: MOCK_FUNDS[3].name,
            amount: MOCK_FUNDS[3].minAmount,
            subscribedAt: new Date().toISOString(),
        };

        storeMock.patchState({
            subscriptions: [subscription],
        });

        const result = await firstValueFrom(
            query.getSubscriptionByFundId$(MOCK_FUNDS[3].id),
        );

        expect(result).toEqual(subscription);
    });

    it('should return undefined from getSubscriptionByFundId$ when it does not exist', async () => {
        storeMock.patchState({ subscriptions: [] });

        const result = await firstValueFrom(query.getSubscriptionByFundId$(999));

        expect(result).toBeUndefined();
    });

    it('should return transactions filtered by fund id from getTransactionsByFundId$', async () => {
        const transactions = [
            {
                id: 'tx-1',
                fundId: MOCK_FUNDS[0].id,
                fundName: MOCK_FUNDS[0].name,
                amount: 75000,
                type: 'SUBSCRIPTION' as const,
                createdAt: new Date().toISOString(),
                notificationMethod: 'EMAIL' as const,
                message: 'Suscripción realizada.',
            },
            {
                id: 'tx-2',
                fundId: MOCK_FUNDS[1].id,
                fundName: MOCK_FUNDS[1].name,
                amount: 125000,
                type: 'SUBSCRIPTION' as const,
                createdAt: new Date().toISOString(),
                notificationMethod: 'SMS' as const,
                message: 'Suscripción realizada.',
            },
            {
                id: 'tx-3',
                fundId: MOCK_FUNDS[0].id,
                fundName: MOCK_FUNDS[0].name,
                amount: 75000,
                type: 'CANCELLATION' as const,
                createdAt: new Date().toISOString(),
                message: 'Cancelación realizada.',
            },
        ];

        storeMock.patchState({ transactions });

        const result = await firstValueFrom(
            query.getTransactionsByFundId$(MOCK_FUNDS[0].id),
        );

        expect(result).toHaveLength(2);
        expect(result.every((item) => item.fundId === MOCK_FUNDS[0].id)).toBe(true);
    });

    it('should return an empty array from getTransactionsByFundId$ when there are no matches', async () => {
        storeMock.patchState({ transactions: [] });

        const result = await firstValueFrom(query.getTransactionsByFundId$(999));

        expect(result).toEqual([]);
    });
});
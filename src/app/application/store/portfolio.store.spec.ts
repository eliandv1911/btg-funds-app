import { beforeEach, describe, expect, it } from 'vitest';
import { Subscription } from 'rxjs';

import { PortfolioStore } from './portfolio.store';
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

describe('PortfolioStore', () => {
    let store: PortfolioStore;

    beforeEach(() => {
        store = new PortfolioStore();
    });

    it('should create with initial state', () => {
        expect(store.snapshot).toEqual(createInitialState());
    });

    it('should expose the current state through state$', () => {
        const emissions: PortfolioState[] = [];
        const subscription = store.state$.subscribe((state) => emissions.push(state));

        expect(emissions).toHaveLength(1);
        expect(emissions[0]).toEqual(createInitialState());

        subscription.unsubscribe();
    });

    it('should replace the whole state with setState', () => {
        const newState: PortfolioState = {
            balance: 320000,
            funds: MOCK_FUNDS,
            subscriptions: [
                {
                    fundId: MOCK_FUNDS[0].id,
                    fundName: MOCK_FUNDS[0].name,
                    amount: MOCK_FUNDS[0].minAmount,
                    subscribedAt: '2026-03-18T00:00:00.000Z',
                },
            ],
            transactions: [
                {
                    id: 'tx-1',
                    fundId: MOCK_FUNDS[0].id,
                    fundName: MOCK_FUNDS[0].name,
                    amount: MOCK_FUNDS[0].minAmount,
                    type: 'SUBSCRIPTION',
                    createdAt: '2026-03-18T00:00:00.000Z',
                    notificationMethod: 'EMAIL',
                    message: 'Suscripción realizada.',
                },
            ],
            loading: true,
            error: 'Error de prueba',
            successMessage: 'Mensaje de éxito',
        };

        store.setState(newState);

        expect(store.snapshot).toEqual(newState);
    });

    it('should merge partial state with patchState', () => {
        store.patchState({
            balance: 450000,
            loading: true,
        });

        expect(store.snapshot).toEqual({
            ...createInitialState(),
            balance: 450000,
            loading: true,
        });
    });

    it('should keep previous values when patchState updates only one property', () => {
        store.patchState({
            funds: MOCK_FUNDS,
        });

        store.patchState({
            error: 'No fue posible cargar los fondos.',
        });

        expect(store.snapshot.balance).toBe(INITIAL_BALANCE);
        expect(store.snapshot.funds).toEqual(MOCK_FUNDS);
        expect(store.snapshot.error).toBe('No fue posible cargar los fondos.');
        expect(store.snapshot.loading).toBe(false);
    });

    it('should reset state to initial state', () => {
        store.patchState({
            balance: 250000,
            funds: MOCK_FUNDS,
            loading: true,
            error: 'Error temporal',
            successMessage: 'Operación exitosa',
        });

        store.reset();

        expect(store.snapshot).toEqual(createInitialState());
    });

    it('should select a slice of state', () => {
        const emissions: number[] = [];
        const subscription = store.select((state) => state.balance).subscribe((value) => {
            emissions.push(value);
        });

        store.patchState({ balance: 400000 });

        expect(emissions).toEqual([INITIAL_BALANCE, 400000]);

        subscription.unsubscribe();
    });

    it('should not emit duplicated selected values because of distinctUntilChanged', () => {
        const emissions: number[] = [];
        const subscription = store.select((state) => state.balance).subscribe((value) => {
            emissions.push(value);
        });

        store.patchState({ loading: true });
        store.patchState({ error: 'mensaje' });
        store.patchState({ balance: INITIAL_BALANCE });
        store.patchState({ balance: 300000 });
        store.patchState({ successMessage: 'ok' });
        store.patchState({ balance: 300000 });

        expect(emissions).toEqual([INITIAL_BALANCE, 300000]);

        subscription.unsubscribe();
    });

    it('should emit when selected slice changes', () => {
        const emissions: string[] = [];
        const subscription = store
            .select((state) => state.error ?? '')
            .subscribe((value) => emissions.push(value));

        store.patchState({ error: 'Primer error' });
        store.patchState({ error: 'Segundo error' });

        expect(emissions).toEqual(['', 'Primer error', 'Segundo error']);

        subscription.unsubscribe();
    });

    it('should allow selecting arrays from state', () => {
        const emissions: number[] = [];
        const subscription = store
            .select((state) => state.funds.length)
            .subscribe((value) => emissions.push(value));

        store.patchState({ funds: MOCK_FUNDS });

        expect(emissions).toEqual([0, MOCK_FUNDS.length]);

        subscription.unsubscribe();
    });
});
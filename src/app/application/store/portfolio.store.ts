import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

import { INITIAL_BALANCE } from '../../domain/constants/initial-data';
import { PortfolioState } from '../../domain/models/portfolio-state.model';

@Injectable({
    providedIn: 'root',
})
export class PortfolioStore {
    private readonly initialState: PortfolioState = {
        balance: INITIAL_BALANCE,
        funds: [],
        subscriptions: [],
        transactions: [],
        loading: false,
        error: null,
        successMessage: null,
    };

    private readonly stateSubject = new BehaviorSubject<PortfolioState>(
        this.initialState,
    );

    readonly state$ = this.stateSubject.asObservable();

    get snapshot(): PortfolioState {
        return this.stateSubject.getValue();
    }

    setState(state: PortfolioState): void {
        this.stateSubject.next(state);
    }

    patchState(partialState: Partial<PortfolioState>): void {
        this.stateSubject.next({
            ...this.snapshot,
            ...partialState,
        });
    }

    reset(): void {
        this.stateSubject.next(this.initialState);
    }

    select<T>(selector: (state: PortfolioState) => T): Observable<T> {
        return this.state$.pipe(
            map(selector),
            distinctUntilChanged(),
        );
    }
}
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Fund } from '../../domain/models/fund.model';
import { PortfolioStore } from '../store/portfolio.store';
import { SubscriptionPosition } from '../../domain/models/portfolio-state.model';
import { Transaction } from '../../domain/models/transaction.model';

@Injectable({
    providedIn: 'root',
})
export class PortfolioQuery {
    private readonly store = inject(PortfolioStore);

    readonly state$ = this.store.state$;

    readonly balance$ = this.store.select((state) => state.balance);
    readonly funds$ = this.store.select((state) => state.funds);
    readonly subscriptions$ = this.store.select((state) => state.subscriptions);
    readonly transactions$ = this.store.select((state) => state.transactions);
    readonly loading$ = this.store.select((state) => state.loading);
    readonly error$ = this.store.select((state) => state.error);
    readonly successMessage$ = this.store.select((state) => state.successMessage);

    isSubscribed$(fundId: number): Observable<boolean> {
        return this.subscriptions$.pipe(
            map((subscriptions) =>
                subscriptions.some((item) => item.fundId === fundId),
            ),
        );
    }

    getSubscriptionAmount$(fundId: number): Observable<number> {
        return this.subscriptions$.pipe(
            map(
                (subscriptions) =>
                    subscriptions.find((item) => item.fundId === fundId)?.amount ?? 0,
            ),
        );
    }

    getFundById$(fundId: number): Observable<Fund | undefined> {
        return this.funds$.pipe(
            map((funds) => funds.find((item) => item.id === fundId)),
        );
    }

    getSubscriptionByFundId$(
        fundId: number,
    ): Observable<SubscriptionPosition | undefined> {
        return this.subscriptions$.pipe(
            map((subscriptions) =>
                subscriptions.find((item) => item.fundId === fundId),
            ),
        );
    }

    getTransactionsByFundId$(fundId: number): Observable<Transaction[]> {
        return this.transactions$.pipe(
            map((transactions) =>
                transactions.filter((item) => item.fundId === fundId),
            ),
        );
    }
}
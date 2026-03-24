import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take } from 'rxjs/operators';

import { FundsApiService } from '../../infrastructure/services/funds-api.service';
import { PortfolioStorageService } from '../../infrastructure/services/portfolio-storage.service';

import { INITIAL_BALANCE } from '../../domain/constants/initial-data';
import { Fund } from '../../domain/models/fund.model';
import { NotificationMethod } from '../../domain/models/notification.model';
import {
  PortfolioState,
  SubscriptionPosition,
} from '../../domain/models/portfolio-state.model';
import { Transaction } from '../../domain/models/transaction.model';
import { generateId } from '../../domain/utils/id.util';
import { formatCop } from '../../domain/utils/currency.util';
import { PortfolioStore } from '../store/portfolio.store';

@Injectable({
  providedIn: 'root',
})
export class PortfolioFacade {
  private readonly fundsApi = inject(FundsApiService);
  private readonly storage = inject(PortfolioStorageService);
  private readonly store = inject(PortfolioStore);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.restoreState();
    this.persistState();
  }

  loadFunds(): void {
    if (this.store.snapshot.funds.length > 0) {
      return;
    }

    this.store.patchState({
      loading: true,
      error: null,
    });

    this.fundsApi.getFunds().pipe(take(1)).subscribe({
      next: (funds) => {
        this.store.patchState({
          funds,
          loading: false,
        });
      },
      error: () => {
        this.store.patchState({
          loading: false,
          error: 'No fue posible cargar los fondos.',
        });
      },
    });
  }

  subscribeToFund(
    fund: Fund,
    notificationMethod: NotificationMethod,
    amount?: number,
  ): boolean {
    this.clearMessages();

    const current = this.store.snapshot;
    const investmentAmount = amount ?? fund.minAmount;

    if (investmentAmount < fund.minAmount) {
      this.store.patchState({
        error: `El monto mínimo para ${fund.name} es ${formatCop(fund.minAmount)}.`,
      });
      return false;
    }

    if (current.balance < investmentAmount) {
      this.store.patchState({
        error: `No tiene saldo disponible para vincularse al fondo ${fund.name}.`,
      });
      return false;
    }

    const existingSubscription = current.subscriptions.find(
      (subscription) => subscription.fundId === fund.id,
    );

    const updatedSubscriptions: SubscriptionPosition[] = existingSubscription
      ? current.subscriptions.map((subscription) =>
          subscription.fundId === fund.id
            ? {
                ...subscription,
                amount: subscription.amount + investmentAmount,
              }
            : subscription,
        )
      : [
          ...current.subscriptions,
          {
            fundId: fund.id,
            fundName: fund.name,
            amount: investmentAmount,
            subscribedAt: new Date().toISOString(),
          },
        ];

    const transaction: Transaction = {
      id: generateId(),
      fundId: fund.id,
      fundName: fund.name,
      amount: investmentAmount,
      type: 'SUBSCRIPTION',
      createdAt: new Date().toISOString(),
      notificationMethod,
      message: `Suscripción realizada. Notificación enviada por ${
        notificationMethod === 'EMAIL' ? 'email' : 'SMS'
      }.`,
    };

    this.store.patchState({
      balance: current.balance - investmentAmount,
      subscriptions: updatedSubscriptions,
      transactions: [transaction, ...current.transactions],
      successMessage: transaction.message,
      error: null,
    });

    return true;
  }

  cancelSubscription(fundId: number): boolean {
    this.clearMessages();

    const current = this.store.snapshot;
    const subscription = current.subscriptions.find(
      (item) => item.fundId === fundId,
    );

    if (!subscription) {
      this.store.patchState({
        error: 'No existe una suscripción activa para ese fondo.',
      });
      return false;
    }

    const transaction: Transaction = {
      id: generateId(),
      fundId: subscription.fundId,
      fundName: subscription.fundName,
      amount: subscription.amount,
      type: 'CANCELLATION',
      createdAt: new Date().toISOString(),
      message: `Cancelación realizada correctamente sobre ${subscription.fundName}.`,
    };

    this.store.patchState({
      balance: current.balance + subscription.amount,
      subscriptions: current.subscriptions.filter(
        (item) => item.fundId !== fundId,
      ),
      transactions: [transaction, ...current.transactions],
      successMessage: transaction.message,
      error: null,
    });

    return true;
  }

  clearMessages(): void {
    this.store.patchState({
      error: null,
      successMessage: null,
    });
  }

  resetPortfolio(): void {
    this.storage.clear();
    this.store.reset();
    this.loadFunds();
  }

  private restoreState(): void {
    const persistedState = this.storage.load();

    if (!persistedState) {
      return;
    }

    this.store.setState({
      balance: persistedState.balance ?? INITIAL_BALANCE,
      funds: persistedState.funds ?? [],
      subscriptions: persistedState.subscriptions ?? [],
      transactions: persistedState.transactions ?? [],
      loading: false,
      error: null,
      successMessage: null,
    });
  }

  private persistState(): void {
    this.store.state$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state: PortfolioState) => {
        this.storage.save({
          ...state,
          loading: false,
          error: null,
          successMessage: null,
        });
      });
  }
}
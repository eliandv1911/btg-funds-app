import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { finalize } from 'rxjs/operators';

import { FundsApiService } from '../../infrastructure/services/funds-api.service';
import { PortfolioStorageService } from '../../infrastructure/services/portfolio-storage.service';

import { INITIAL_BALANCE } from '../../domain/constants/initial-data';
import { Fund } from '../../domain/models/fund.model';
import { NotificationMethod } from '../../domain/models/notification.model';
import { PortfolioState, SubscriptionPosition } from '../../domain/models/portfolio-state.model';
import { Transaction } from '../../domain/models/transaction.model';
import { generateId } from '../../domain/utils/id.util';
import { formatCop } from '../../domain/utils/currency.util';

@Injectable({
  providedIn: 'root',
})
export class PortfolioFacade {
  private readonly fundsApi = inject(FundsApiService);
  private readonly storage = inject(PortfolioStorageService);

  private readonly state = signal<PortfolioState>({
    balance: INITIAL_BALANCE,
    funds: [],
    subscriptions: [],
    transactions: [],
    loading: false,
    error: null,
    successMessage: null,
  });

  readonly balance = computed(() => this.state().balance);
  readonly funds = computed(() => this.state().funds);
  readonly subscriptions = computed(() => this.state().subscriptions);
  readonly transactions = computed(() => this.state().transactions);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly successMessage = computed(() => this.state().successMessage);

  constructor() {
    this.restoreState();

    effect(() => {
      const currentState = this.state();

      this.storage.save({
        ...currentState,
        loading: false,
      });
    });
  }

  loadFunds(): void {
    if (this.state().funds.length > 0) {
      return;
    }

    this.patchState({
      loading: true,
      error: null,
    });

    this.fundsApi
      .getFunds()
      .pipe(
        finalize(() => {
          this.patchState({ loading: false });
        }),
      )
      .subscribe({
        next: (funds) => {
          this.patchState({ funds });
        },
        error: () => {
          this.patchState({
            error: 'No fue posible cargar los fondos.',
          });
        },
      });
  }

  subscribeToFund(fund: Fund, notificationMethod: NotificationMethod, amount?: number): boolean {
    this.clearMessages();

    const current = this.state();
    const investmentAmount = amount ?? fund.minAmount;

    if (investmentAmount < fund.minAmount) {
      this.patchState({
        error: `El monto mínimo para ${fund.name} es ${formatCop(fund.minAmount)}.`,
      });
      return false;
    }

    if (current.balance < investmentAmount) {
      this.patchState({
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

    this.patchState({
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

    const current = this.state();
    const subscription = current.subscriptions.find((item) => item.fundId === fundId);

    if (!subscription) {
      this.patchState({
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

    this.patchState({
      balance: current.balance + subscription.amount,
      subscriptions: current.subscriptions.filter((item) => item.fundId !== fundId),
      transactions: [transaction, ...current.transactions],
      successMessage: transaction.message,
      error: null,
    });

    return true;
  }

  isSubscribed(fundId: number): boolean {
    return this.state().subscriptions.some((item) => item.fundId === fundId);
  }

  getSubscriptionAmount(fundId: number): number {
    return this.state().subscriptions.find((item) => item.fundId === fundId)?.amount ?? 0;
  }

  clearMessages(): void {
    this.patchState({
      error: null,
      successMessage: null,
    });
  }

  resetPortfolio(): void {
    this.storage.clear();

    this.patchState({
      balance: INITIAL_BALANCE,
      funds: [],
      subscriptions: [],
      transactions: [],
      loading: false,
      error: null,
      successMessage: null,
    });

    this.loadFunds();
  }

  private restoreState(): void {
    const persistedState = this.storage.load();

    if (!persistedState) {
      return;
    }

    this.state.set({
      balance: persistedState.balance ?? INITIAL_BALANCE,
      funds: persistedState.funds ?? [],
      subscriptions: persistedState.subscriptions ?? [],
      transactions: persistedState.transactions ?? [],
      loading: false,
      error: null,
      successMessage: null,
    });
  }

  private patchState(partialState: Partial<PortfolioState>): void {
    this.state.update((currentState) => ({
      ...currentState,
      ...partialState,
    }));
  }
}

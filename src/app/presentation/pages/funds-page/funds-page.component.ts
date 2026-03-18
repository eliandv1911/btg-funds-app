import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { combineLatest, map, take } from 'rxjs';

import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { PortfolioQuery } from '../../../application/queries/portfolio.query';
import { Fund } from '../../../domain/models/fund.model';
import { formatCop } from '../../../domain/utils/currency.util';

import { BalanceCardComponent } from '../../components/molecules/balance-card/balance-card.component';
import { StatusAlertComponent } from '../../components/atoms/status-alert/status-alert.component';
import { FundCardComponent } from '../../components/organisms/fund-card/fund-card.component';
import { SubscribeModalComponent } from '../../components/organisms/subscribe-modal/subscribe-modal.component';
import { ButtonComponent } from '../../components/atoms/button/button.component';
import { ConfirmDialogComponent } from '../../components/organisms/confirm-dialog/confirm-dialog.component';

interface FundCardViewModel {
  fund: Fund;
  subscribed: boolean;
  subscribedAmount: number;
}

@Component({
  selector: 'app-funds-page',
  standalone: true,
  imports: [
    CommonModule,
    BalanceCardComponent,
    StatusAlertComponent,
    FundCardComponent,
    SubscribeModalComponent,
    ButtonComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './funds-page.component.html',
})
export class FundsPageComponent implements OnInit {
  readonly portfolioFacade = inject(PortfolioFacade);
  readonly portfolioQuery = inject(PortfolioQuery);

  readonly balance$ = this.portfolioQuery.balance$;
  readonly error$ = this.portfolioQuery.error$;
  readonly successMessage$ = this.portfolioQuery.successMessage$;
  readonly loading$ = this.portfolioQuery.loading$;

  readonly fundsVm$ = combineLatest([
    this.portfolioQuery.funds$,
    this.portfolioQuery.subscriptions$,
  ]).pipe(
    map(([funds, subscriptions]) =>
      funds.map((fund): FundCardViewModel => {
        const subscription = subscriptions.find(
          (item) => item.fundId === fund.id,
        );

        return {
          fund,
          subscribed: !!subscription,
          subscribedAmount: subscription?.amount ?? 0,
        };
      }),
    ),
  );

  isSubscribeModalOpen = false;
  selectedFund: Fund | null = null;

  isCancelDialogOpen = false;
  fundIdPendingCancellation: number | null = null;
  cancelDialogMessage = '';

  ngOnInit(): void {
    this.portfolioFacade.loadFunds();
  }

  openSubscribeModal(fund: Fund): void {
    this.portfolioFacade.clearMessages();
    this.selectedFund = fund;
    this.isSubscribeModalOpen = true;
  }

  closeSubscribeModal(): void {
    this.isSubscribeModalOpen = false;
    this.selectedFund = null;
  }

  confirmSubscription(event: {
    fund: Fund;
    amount: number;
    notificationMethod: 'EMAIL' | 'SMS';
  }): void {
    const success = this.portfolioFacade.subscribeToFund(
      event.fund,
      event.notificationMethod,
      event.amount,
    );
    this.closeSubscribeModal();
  }

  openCancelConfirmation(fundId: number): void {
    this.portfolioFacade.clearMessages();
    this.fundIdPendingCancellation = fundId;
    this.isCancelDialogOpen = true;
    this.buildCancelDialogMessage(fundId);
  }

  closeCancelConfirmation(): void {
    this.isCancelDialogOpen = false;
    this.fundIdPendingCancellation = null;
    this.cancelDialogMessage = '';
  }

  confirmCancellation(): void {
    if (this.fundIdPendingCancellation === null) {
      return;
    }

    const success = this.portfolioFacade.cancelSubscription(
      this.fundIdPendingCancellation,
    );

    if (success) {
      this.closeCancelConfirmation();
    }
  }

  resetPortfolio(): void {
    this.portfolioFacade.resetPortfolio();
    this.closeSubscribeModal();
    this.closeCancelConfirmation();
  }

  private buildCancelDialogMessage(fundId: number): void {
    combineLatest([
      this.portfolioQuery.getFundById$(fundId),
      this.portfolioQuery.getSubscriptionAmount$(fundId),
    ])
      .pipe(take(1))
      .subscribe(([fund, amount]) => {
        if (!fund) {
          this.cancelDialogMessage = '¿Deseas cancelar esta suscripción?';
          return;
        }

        this.cancelDialogMessage =
          `Vas a cancelar tu suscripción al fondo ${fund.name} por ${formatCop(amount)}. ` +
          'Esta acción devolverá el saldo a tu portafolio.';
      });
  }
}
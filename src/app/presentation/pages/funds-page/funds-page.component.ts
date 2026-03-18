import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';

import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { Fund } from '../../../domain/models/fund.model';
import { formatCop } from '../../../domain/utils/currency.util';

import { BalanceCardComponent } from '../../components/molecules/balance-card/balance-card.component';
import { StatusAlertComponent } from '../../components/atoms/status-alert/status-alert.component';
import { FundCardComponent } from '../../components/organisms/fund-card/fund-card.component';
import { SubscribeModalComponent } from '../../components/organisms/subscribe-modal/subscribe-modal.component';
import { ButtonComponent } from '../../components/atoms/button/button.component';
import { ConfirmDialogComponent } from '../../components/organisms/confirm-dialog/confirm-dialog.component';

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
  templateUrl: 'funds-page.component.html',
})
export class FundsPageComponent implements OnInit {
  readonly portfolioFacade = inject(PortfolioFacade);

  readonly isSubscribeModalOpen = signal(false);
  readonly selectedFund = signal<Fund | null>(null);

  readonly isCancelDialogOpen = signal(false);
  readonly fundIdPendingCancellation = signal<number | null>(null);

  ngOnInit(): void {
    this.portfolioFacade.loadFunds();
  }

  openSubscribeModal(fund: Fund): void {
    this.portfolioFacade.clearMessages();
    this.selectedFund.set(fund);
    this.isSubscribeModalOpen.set(true);
  }

  closeSubscribeModal(): void {
    this.isSubscribeModalOpen.set(false);
    this.selectedFund.set(null);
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

    if (success) {
      this.closeSubscribeModal();
    }
  }

  openCancelConfirmation(fundId: number): void {
    this.portfolioFacade.clearMessages();
    this.fundIdPendingCancellation.set(fundId);
    this.isCancelDialogOpen.set(true);
  }

  closeCancelConfirmation(): void {
    this.isCancelDialogOpen.set(false);
    this.fundIdPendingCancellation.set(null);
  }

  confirmCancellation(): void {
    const fundId = this.fundIdPendingCancellation();

    if (fundId === null) {
      return;
    }

    const success = this.portfolioFacade.cancelSubscription(fundId);

    if (success) {
      this.closeCancelConfirmation();
    }
  }

  cancelDialogMessage(): string {
    const fundId = this.fundIdPendingCancellation();

    if (fundId === null) {
      return '';
    }

    const fund = this.portfolioFacade.funds().find((item) => item.id === fundId);
    const amount = this.portfolioFacade.getSubscriptionAmount(fundId);

    if (!fund) {
      return '¿Deseas cancelar esta suscripción?';
    }

    return `Vas a cancelar tu suscripción al fondo ${fund.name} por ${formatCop(amount)}. Esta acción devolverá el saldo a tu portafolio.`;
  }

  resetPortfolio(): void {
    this.portfolioFacade.resetPortfolio();
    this.closeSubscribeModal();
    this.closeCancelConfirmation();
  }
}

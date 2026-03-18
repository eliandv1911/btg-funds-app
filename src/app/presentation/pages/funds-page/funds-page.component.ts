import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';

import { PortfolioFacade } from '../../../application/facades/portfolio.facade';

import { BalanceCardComponent } from '../../components/molecules/balance-card/balance-card.component';
import { StatusAlertComponent } from '../../components/atoms/status-alert/status-alert.component';
import { FundCardComponent } from '../../components/organisms/fund-card/fund-card.component';
import { SubscribeModalComponent } from '../../components/organisms/subscribe-modal/subscribe-modal.component';
import { Fund } from '../../../domain/models/fund.model';
import { ButtonComponent } from '../../components/atoms/button/button.component';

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
  ],
  templateUrl: './funds-page.component.html',
})
export class FundsPageComponent implements OnInit {
  readonly portfolioFacade = inject(PortfolioFacade);

  readonly isSubscribeModalOpen = signal(false);
  readonly selectedFund = signal<Fund | null>(null);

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

  cancelSubscription(fundId: number): void {
    this.portfolioFacade.cancelSubscription(fundId);
  }

  resetPortfolio(): void {
    this.portfolioFacade.resetPortfolio();
  }
}

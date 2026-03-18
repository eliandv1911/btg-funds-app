import { Component, OnInit, inject } from '@angular/core';
import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { Fund } from '../../../domain/models/fund.model';
import { BalanceCardComponent } from '../../components/molecules/balance-card/balance-card.component';
import { StatusAlertComponent } from '../../components/atoms/status-alert/status-alert.component';
import { FundCardComponent } from '../../components/organisms/fund-card/fund-card.component';

@Component({
  selector: 'app-funds-page',
  standalone: true,
  imports: [BalanceCardComponent, StatusAlertComponent, FundCardComponent],
  templateUrl: './funds-page.component.html',
})
export class FundsPageComponent implements OnInit {
  readonly portfolioFacade = inject(PortfolioFacade);

  ngOnInit(): void {
    this.portfolioFacade.loadFunds();
  }

  subscribeToFund(fund: Fund): void {
    this.portfolioFacade.subscribeToFund(fund, 'EMAIL');
  }

  cancelSubscription(fundId: number): void {
    this.portfolioFacade.cancelSubscription(fundId);
  }
}

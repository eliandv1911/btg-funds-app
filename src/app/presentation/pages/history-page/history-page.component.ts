import { Component, inject } from '@angular/core';
import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { TransactionListComponent } from '../../components/organisms/transaction-list/transaction-list.component';
import { EmptyStateComponent } from '../../components/molecules/empty-state/empty-state.component';
import { PortfolioQuery } from '../../../application/queries/portfolio.query';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-history-page',
  standalone: true,
  imports: [TransactionListComponent, EmptyStateComponent, AsyncPipe],
  templateUrl: './history-page.component.html',
})
export class HistoryPageComponent {
  readonly portfolioFacade = inject(PortfolioFacade);
  readonly portfolioQuery = inject(PortfolioQuery);
}

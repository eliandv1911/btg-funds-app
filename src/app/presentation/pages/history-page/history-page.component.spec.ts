import { of } from 'rxjs';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { render, screen } from '@testing-library/angular';
import { describe, expect, it, vi } from 'vitest';

import { HistoryPageComponent } from './history-page.component';
import { PortfolioFacade } from '../../../application/facades/portfolio.facade';
import { PortfolioQuery } from '../../../application/queries/portfolio.query';
import { Transaction } from '../../../domain/models/transaction.model';

registerLocaleData(localeEsCo);

describe('HistoryPageComponent', () => {
  const createFacadeMock = () => ({
    loadFunds: vi.fn(),
    clearMessages: vi.fn(),
    subscribeToFund: vi.fn(),
    cancelSubscription: vi.fn(),
    resetPortfolio: vi.fn(),
  });

  const createQueryMock = (transactions: Transaction[]) => ({
    transactions$: of(transactions),
  });

  it('should render empty state when there are no transactions', async () => {
    await render(HistoryPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: createFacadeMock() },
        { provide: PortfolioQuery, useValue: createQueryMock([]) },
      ],
    });

    expect(
      screen.getByRole('heading', { name: /historial de transacciones/i }),
    ).toBeTruthy();

    expect(
      screen.getByText(/aún no tienes movimientos/i),
    ).toBeTruthy();

    expect(
      screen.getByText(
        /cuando realices una suscripción o cancelación, aparecerá aquí/i,
      ),
    ).toBeTruthy();
  });

  it('should render the transaction list when transactions exist', async () => {
    const transactions: Transaction[] = [
      {
        id: '1',
        fundId: 1,
        fundName: 'Fondo 1',
        amount: 100000,
        type: 'SUBSCRIPTION',
        createdAt: '2026-03-17T10:00:00.000Z',
        notificationMethod: 'EMAIL',
        message: 'Suscripcion realizada',
      },
    ];

    await render(HistoryPageComponent, {
      providers: [
        { provide: PortfolioFacade, useValue: createFacadeMock() },
        { provide: PortfolioQuery, useValue: createQueryMock(transactions) },
      ],
    });

    expect(screen.getByText('Fondo 1')).toBeTruthy();
  });
});
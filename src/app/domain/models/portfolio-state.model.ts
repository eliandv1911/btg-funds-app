import { Fund } from './fund.model';
import { Transaction } from './transaction.model';

export interface SubscriptionPosition {
  fundId: number;
  fundName: string;
  amount: number;
  subscribedAt: string;
}

export interface PortfolioState {
  balance: number;
  funds: Fund[];
  subscriptions: SubscriptionPosition[];
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

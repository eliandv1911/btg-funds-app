import { NotificationMethod } from './notification.model';

export type TransactionType = 'SUBSCRIPTION' | 'CANCELLATION';

export interface Transaction {
  id: string;
  fundId: number;
  fundName: string;
  amount: number;
  type: TransactionType;
  createdAt: string;
  notificationMethod?: NotificationMethod;
  message: string;
}

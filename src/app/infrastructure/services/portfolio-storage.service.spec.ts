import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { PortfolioStorageService } from './portfolio-storage.service';
import { PORTFOLIO_STORAGE_KEY } from '../../domain/constants/storage-keys';
import { PortfolioState } from '../../domain/models/portfolio-state.model';

const mockState: PortfolioState = {
  balance: 500000,
  funds: [],
  subscriptions: [],
  transactions: [],
  loading: false,
  error: null,
  successMessage: null,
};

describe('PortfolioStorageService', () => {
  let service: PortfolioStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PortfolioStorageService],
    });

    service = TestBed.inject(PortfolioStorageService);
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should save state in localStorage', () => {
    service.save(mockState);

    expect(localStorage.getItem(PORTFOLIO_STORAGE_KEY)).toBe(JSON.stringify(mockState));
  });

  it('should load state from localStorage', () => {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(mockState));

    expect(service.load()).toEqual(mockState);
  });

  it('should return null when there is no stored state', () => {
    expect(service.load()).toBeNull();
  });

  it('should clear the stored state', () => {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(mockState));

    service.clear();

    expect(localStorage.getItem(PORTFOLIO_STORAGE_KEY)).toBeNull();
  });

  it('should return null and log an error when parsing fails', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, '{invalid-json');

    expect(service.load()).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });
});

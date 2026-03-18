import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';

import { FundsApiService } from './funds-api.service';
import { MOCK_FUNDS } from '../../domain/constants/initial-data';

describe('FundsApiService', () => {
  let service: FundsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FundsApiService],
    });

    service = TestBed.inject(FundsApiService);
  });

  it('should return the mock funds', async () => {
    vi.useFakeTimers();

    const fundsPromise = firstValueFrom(service.getFunds());
    await vi.advanceTimersByTimeAsync(400);

    await expect(fundsPromise).resolves.toEqual(MOCK_FUNDS);

    vi.useRealTimers();
  });
});

import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { Fund } from '../../domain/models/fund.model';
import { MOCK_FUNDS } from '../../domain/constants/initial-data';

@Injectable({
  providedIn: 'root',
})
export class FundsApiService {
  getFunds(): Observable<Fund[]> {
    return of(MOCK_FUNDS).pipe(delay(400));
  }
}

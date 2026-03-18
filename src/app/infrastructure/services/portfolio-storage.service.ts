import { Injectable } from '@angular/core';
import { PortfolioState } from '../../domain/models/portfolio-state.model';
import { PORTFOLIO_STORAGE_KEY } from '../../domain/constants/storage-keys';

@Injectable({
  providedIn: 'root',
})
export class PortfolioStorageService {
  save(state: PortfolioState): void {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('No fue posible guardar el estado en localStorage.', error);
    }
  }

  load(): PortfolioState | null {
    try {
      const rawState = localStorage.getItem(PORTFOLIO_STORAGE_KEY);

      if (!rawState) {
        return null;
      }

      return JSON.parse(rawState) as PortfolioState;
    } catch (error) {
      console.error('No fue posible leer el estado desde localStorage.', error);
      return null;
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch (error) {
      console.error('No fue posible limpiar el estado en localStorage.', error);
    }
  }
}

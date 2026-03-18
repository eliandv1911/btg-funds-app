import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';

import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
  it('should render brand and navigation links', async () => {
    const { container } = await render(MainLayoutComponent, {
      providers: [provideRouter([])],
    });

    expect(screen.getByRole('link', { name: 'BTG Funds' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Fondos' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Historial' })).toBeTruthy();
    expect(container.querySelector('main')).toBeTruthy();
  });
});

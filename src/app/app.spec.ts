import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';

import { App } from './app';

describe('App', () => {
  it('should create the app', async () => {
    const { fixture } = await render(App, {
      providers: [provideRouter([])],
    });

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should expose the app title signal value', async () => {
    const { fixture } = await render(App, {
      providers: [provideRouter([])],
    });

    expect(fixture.componentInstance['title']()).toBe('btg-funds-app');
  });

  it('should render the main layout navigation', async () => {
    await render(App, {
      providers: [provideRouter([])],
    });

    expect(screen.getByRole('link', { name: 'BTG Funds' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Fondos' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Historial' })).toBeTruthy();
  });
});

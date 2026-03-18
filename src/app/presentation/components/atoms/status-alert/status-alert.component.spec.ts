import { render, screen } from '@testing-library/angular';

import { StatusAlertComponent } from './status-alert.component';

describe('StatusAlertComponent', () => {
  it('should render the alert message with the selected type', async () => {
    await render('<app-status-alert [message]="message" [type]="type" />', {
      imports: [StatusAlertComponent],
      componentProperties: {
        message: 'Operacion exitosa',
        type: 'success' as const,
      },
    });

    const alert = screen.getByRole('alert');

    expect(alert.textContent).toContain('Operacion exitosa');
    expect((alert as HTMLDivElement).className).toContain('alert-success');
  });

  it('should not render anything when message is null', async () => {
    await render('<app-status-alert [message]="message" />', {
      imports: [StatusAlertComponent],
      componentProperties: { message: null },
    });

    expect(screen.queryByRole('alert')).toBeNull();
  });
});

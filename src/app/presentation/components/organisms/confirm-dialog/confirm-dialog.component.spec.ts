import { render, screen, fireEvent } from '@testing-library/angular';
import { vi } from 'vitest';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  it('should not render dialog when closed', async () => {
    await render('<app-confirm-dialog [isOpen]="false" />', {
      imports: [ConfirmDialogComponent],
    });

    expect(screen.queryByText(/Confirmar cancelaci/)).toBeNull();
  });

  it('should render dialog content when open', async () => {
    await render(
      '<app-confirm-dialog [isOpen]="true" [title]="title" [message]="message" />',
      {
        imports: [ConfirmDialogComponent],
        componentProperties: {
          title: 'Confirmar',
          message: 'Seguro que deseas continuar',
        },
      },
    );

    expect(screen.getByText('Confirmar')).toBeTruthy();
    expect(screen.getByText('Seguro que deseas continuar')).toBeTruthy();
  });

  it('should emit confirm when clicking confirm button', async () => {
    const handleConfirm = vi.fn();

    await render('<app-confirm-dialog [isOpen]="true" (confirm)="handleConfirm()" />', {
      imports: [ConfirmDialogComponent],
      componentProperties: { handleConfirm },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirmar cancelaci/i }));

    expect(handleConfirm).toHaveBeenCalled();
  });
});

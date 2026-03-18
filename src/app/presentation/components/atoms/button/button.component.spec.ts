import { render, screen, fireEvent } from '@testing-library/angular';
import { vi } from 'vitest';

import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  it('should render variant and type on button element', async () => {
    await render('<app-button [variant]="variant" [type]="type">Guardar</app-button>', {
      imports: [ButtonComponent],
      componentProperties: {
        variant: 'outline-secondary' as const,
        type: 'submit' as const,
      },
    });

    const button = screen.getByRole('button', { name: 'Guardar' }) as HTMLButtonElement;

    expect(button.className).toContain('btn-outline-secondary');
    expect(button.type).toBe('submit');
  });

  it('should emit clicked when enabled', async () => {
    const handleClick = vi.fn();

    await render('<app-button (clicked)="handleClick()">Guardar</app-button>', {
      imports: [ButtonComponent],
      componentProperties: { handleClick },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(handleClick).toHaveBeenCalled();
  });

  it('should not emit clicked when disabled', async () => {
    const handleClick = vi.fn();

    await render(
      '<app-button [disabled]="true" (clicked)="handleClick()">Guardar</app-button>',
      {
        imports: [ButtonComponent],
        componentProperties: { handleClick },
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(handleClick).not.toHaveBeenCalled();
  });
});

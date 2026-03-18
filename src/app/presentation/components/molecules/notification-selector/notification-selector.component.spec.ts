import { FormControl, FormGroup, Validators } from '@angular/forms';
import { render, screen } from '@testing-library/angular';

import { NotificationSelectorComponent } from './notification-selector.component';

describe('NotificationSelectorComponent', () => {
  it('should render notification method options', async () => {
    await render('<app-notification-selector [formGroup]="formGroup" />', {
      imports: [NotificationSelectorComponent],
      componentProperties: {
        formGroup: new FormGroup({
          notificationMethod: new FormControl<string | null>('EMAIL', Validators.required),
        }),
      },
    });

    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('SMS')).toBeTruthy();
  });

  it('should render validation message when control is touched and invalid', async () => {
    const formGroup = new FormGroup({
      notificationMethod: new FormControl<string | null>(null, Validators.required),
    });
    formGroup.get('notificationMethod')?.markAsTouched();

    await render('<app-notification-selector [formGroup]="formGroup" />', {
      imports: [NotificationSelectorComponent],
      componentProperties: { formGroup },
    });

    expect(screen.getByText(/Debe seleccionar/)).toBeTruthy();
  });
});

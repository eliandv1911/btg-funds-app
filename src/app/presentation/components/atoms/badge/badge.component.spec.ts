import { render, screen } from '@testing-library/angular';

import { BadgeComponent } from './badge.component';

describe('BadgeComponent', () => {
  it('should render the badge text and theme class', async () => {
    await render('<app-badge [text]="text" [theme]="theme" />', {
      imports: [BadgeComponent],
      componentProperties: {
        text: 'FPV',
        theme: 'success' as const,
      },
    });

    const badge = screen.getByText('FPV') as HTMLSpanElement;

    expect(badge.className).toContain('text-bg-success');
  });
});

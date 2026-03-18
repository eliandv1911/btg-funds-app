import { render, screen } from '@testing-library/angular';

import { EmptyStateComponent } from './empty-state.component';

describe('EmptyStateComponent', () => {
  it('should render title and description', async () => {
    await render('<app-empty-state [title]="title" [description]="description" />', {
      imports: [EmptyStateComponent],
      componentProperties: {
        title: 'Sin movimientos',
        description: 'Todavia no hay datos',
      },
    });

    expect(screen.getByText('Sin movimientos')).toBeTruthy();
    expect(screen.getByText('Todavia no hay datos')).toBeTruthy();
  });
});

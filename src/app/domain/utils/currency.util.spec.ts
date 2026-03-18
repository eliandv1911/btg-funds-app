import { formatCop } from './currency.util';

describe('formatCop', () => {
  it('should format values as COP currency without decimals', () => {
    expect(formatCop(500000).replace(/\s+/g, ' ')).toBe('$ 500.000');
  });

  it('should round decimal values to zero fraction digits', () => {
    expect(formatCop(1234.56).replace(/\s+/g, ' ')).toBe('$ 1.235');
  });
});

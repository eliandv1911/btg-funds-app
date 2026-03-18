import { generateId } from './id.util';

describe('generateId', () => {
  it('should return an id with timestamp and random suffix', () => {
    const id = generateId();

    expect(id).toMatch(/^\d+-[a-z0-9]{8}$/);
  });

  it('should generate different ids on consecutive calls', () => {
    const firstId = generateId();
    const secondId = generateId();

    expect(firstId).not.toBe(secondId);
  });
});

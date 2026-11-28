import { describe, expect, it } from 'vitest';
import { joinBase } from './url';

describe('joinBase', () => {
  it('dokleja ścieżkę do base z ukośnikiem', () => {
    expect(joinBase('/notatki/', 'plyny/')).toBe('/notatki/plyny/');
  });
  it('dodaje ukośnik, gdy base go nie ma', () => {
    expect(joinBase('/notatki', 'plyny/')).toBe('/notatki/plyny/');
  });
  it('nie dubluje ukośników', () => {
    expect(joinBase('/notatki/', '/plyny/')).toBe('/notatki/plyny/');
  });
  it('pusta ścieżka daje sam base', () => {
    expect(joinBase('/notatki/')).toBe('/notatki/');
  });
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider } from '@/components/ThemeProvider';
import { EmergencyScope } from '@/components/ui/haunted/EmergencyScope';
import { GhostTradeLabel } from '@/components/ui/haunted/GhostTradeLabel';
import { HeaderSilhouette } from '@/components/ui/haunted/HeaderSilhouette';
import { FogLayer } from '@/components/ui/haunted/FogLayer';
import { HAUNTED_CLASS, THEME_STORAGE_KEY } from '@/lib/theme';

function setTheme(theme: 'normal' | 'haunted') {
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.documentElement.classList.toggle(HAUNTED_CLASS, theme === 'haunted');
}

describe('Haunted art (Requirements 11.1, 11.2, 11.5, 11.6, 11.8)', () => {
  beforeEach(() => setTheme('haunted'));
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.classList.remove(HAUNTED_CLASS);
  });

  it('draws the header band as decorative art, 170 px band on Home and 112 px elsewhere', () => {
    const home = render(
      <ThemeProvider>
        <HeaderSilhouette home />
      </ThemeProvider>,
    );
    const homeSvg = home.container.querySelector('[data-haunted-art="header-silhouette"]');
    expect(homeSvg?.getAttribute('aria-hidden')).toBe('true');
    expect(homeSvg?.getAttribute('viewBox')).toBe('0 0 390 170');
    expect(homeSvg?.getAttribute('class')).toContain('pointer-events-none');
    home.unmount();

    const page = render(
      <ThemeProvider>
        <HeaderSilhouette />
      </ThemeProvider>,
    );
    const pageSvg = page.container.querySelector('[data-haunted-art="header-silhouette"]');
    expect(pageSvg?.getAttribute('aria-hidden')).toBe('true');
    expect(pageSvg?.getAttribute('viewBox')).toBe('0 0 390 112');
  });

  it('puts the real trade in the ghost label', () => {
    const { container } = render(
      <ThemeProvider>
        <GhostTradeLabel trade="plumber" />
      </ThemeProvider>,
    );
    expect(container.querySelector('[data-ghost]')?.textContent).toBe('Poltergeist (Plumber)');
  });

  it('keeps the fog layer free of pointer events', () => {
    const { container } = render(
      <ThemeProvider>
        <FogLayer />
      </ThemeProvider>,
    );
    const fog = container.querySelector('[data-haunted-art="fog"]');
    expect(fog?.getAttribute('class')).toContain('pointer-events-none');
    expect(fog?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows no band and no ghost label on an Emergency_Page', () => {
    const { container } = render(
      <ThemeProvider>
        <HeaderSilhouette home />
        <GhostTradeLabel trade="plumber" />
        <EmergencyScope />
      </ThemeProvider>,
    );
    expect(container.querySelector('[data-haunted-art]')).toBeNull();
    expect(container.querySelector('[data-ghost]')).toBeNull();
  });

  it('shows nothing in the Normal theme', () => {
    setTheme('normal');
    const { container } = render(
      <ThemeProvider>
        <HeaderSilhouette home />
        <GhostTradeLabel trade="plumber" />
      </ThemeProvider>,
    );
    expect(container.querySelector('[data-haunted-art]')).toBeNull();
    expect(container.querySelector('[data-ghost]')).toBeNull();
  });
});

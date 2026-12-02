// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@/components/ThemeProvider';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

import { SiteHeader } from '@/components/ui/SiteHeader';

function renderHeader(path: string) {
  pathname = path;
  return render(
    <ThemeProvider>
      <SiteHeader />
    </ThemeProvider>,
  );
}

describe('Header_Logo (Requirement 19.1 to 19.4)', () => {
  afterEach(cleanup);

  it.each(['/', '/inspect/abc', '/emergency'])('is present and decorative on %s', (path) => {
    const { container } = renderHeader(path);
    const svg = container.querySelector('header svg[width="24"]') as SVGElement;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.getAttribute('height')).toBe('24');
  });

  it('leaves the title link accessible name unchanged', () => {
    renderHeader('/');
    expect(screen.getByRole('link', { name: 'Haunted House Inspector' })).not.toBeNull();
  });

  it('uses currentColor and no hex or rgb colour', () => {
    const { container } = renderHeader('/');
    const html = (container.querySelector('header svg[width="24"]') as SVGElement).outerHTML;
    expect(html).toContain('currentColor');
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(/);
    const source = readFileSync('src/components/ui/HeaderLogo.tsx', 'utf8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|animate-|transition|duration-|haunted:[a-z-]*\bhidden/);
  });
});

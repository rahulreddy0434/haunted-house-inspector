// @vitest-environment jsdom
// jsdom has no layout, so this pins the class decisions that keep the Pro header at 112 px
// in Haunted mode at 390 px (Requirement 11.2): one row, title allowed to shrink and wrap.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider } from '@/components/ThemeProvider';

let pathname = '/pro';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

import { SiteHeader } from '@/components/ui/SiteHeader';

function renderHeader(path: string, tag?: 'PRO') {
  pathname = path;
  return render(
    <ThemeProvider>
      <SiteHeader tag={tag} />
    </ThemeProvider>,
  );
}

describe('SiteHeader Pro layout (Requirement 11.2)', () => {
  afterEach(cleanup);

  it('keeps title, PRO tag and switch on one row in Haunted mode', () => {
    const { container } = renderHeader('/pro', 'PRO');
    const row = container.querySelector('header > div:not(.sr-only)') as HTMLElement;
    expect(row.className).toContain('haunted:flex-nowrap');
    const titleGroup = row.children[0] as HTMLElement;
    expect(titleGroup.className).toContain('min-w-0');
    expect((row.children[1] as HTMLElement).className).toContain('shrink-0');
    const link = container.querySelector('a[href="/"]') as HTMLElement;
    expect(link.className).toContain('haunted:text-xl');
    expect(link.className).toContain('haunted:leading-6');
    expect(link.className).toContain('haunted:max-w-[200px]');
  });

  it('uses a 112 px min height on Pro and 170 px on Home', () => {
    const pro = renderHeader('/pro', 'PRO');
    expect(pro.container.querySelector('header')?.className).toContain('haunted:min-h-[112px]');
    cleanup();
    const home = renderHeader('/');
    expect(home.container.querySelector('header')?.className).toContain('haunted:min-h-[170px]');
    expect(home.container.querySelector('a[href="/"]')?.className).toContain('haunted:leading-[30px]');
  });
});

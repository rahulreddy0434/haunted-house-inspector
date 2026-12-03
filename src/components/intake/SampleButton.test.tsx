// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { GuidedIntake } from '@/components/intake/GuidedIntake';
import { SAMPLE_FAILED_MESSAGE } from '@/lib/intake/copy';
import { SAMPLE_MANIFEST } from '@/lib/intake/sampleManifest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

const SAMPLE_BUTTON = 'No photo handy? Try it with a sample photo';
const FIRST = SAMPLE_MANIFEST[0];
const SECOND = SAMPLE_MANIFEST[1];

let fetchMock: ReturnType<typeof vi.fn>;

function okResponse(): Response {
  return fakeResponse(200, new Blob(['sample-bytes'], { type: 'image/jpeg' }));
}

/** A minimal fetch Response whose blob() is a jsdom Blob (undici's Response mangles jsdom Blobs). */
function fakeResponse(status: number, blob: Blob = new Blob(['no'])): Response {
  return { ok: status >= 200 && status < 300, status, blob: async () => blob } as Response;
}

beforeEach(() => {
  window.localStorage.clear();
  fetchMock = vi.fn(async () => okResponse());
  vi.stubGlobal('fetch', fetchMock);
  URL.createObjectURL = vi.fn(() => 'blob:sample');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const sampleButton = () => screen.queryByRole('button', { name: SAMPLE_BUTTON });

async function tapSample(file: string) {
  fireEvent.click(screen.getByRole('button', { name: SAMPLE_BUTTON }));
  await screen.findByText(file);
}

function removeSample(file: string) {
  fireEvent.click(screen.getByRole('button', { name: `Remove ${file}` }));
}

const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));
const back = () => fireEvent.click(screen.getByRole('button', { name: 'Back' }));

const location = () => screen.getByRole('combobox', { name: /^Where is the problem\?/ }) as HTMLSelectElement;
const duration = () =>
  screen.getByRole('combobox', { name: /^How long has this been going on\?/ }) as HTMLSelectElement;
const checkbox = (name: string) => screen.getByRole('checkbox', { name }) as HTMLInputElement;
const checkedBoxes = () =>
  (screen.queryAllByRole('checkbox') as HTMLInputElement[]).filter((c) => c.checked);

describe('Sample_Button', () => {
  it('is shown on Step 1 while no file is selected and hidden once a file is selected', async () => {
    render(<GuidedIntake />);
    expect(sampleButton()).not.toBeNull();

    await tapSample(FIRST.file);
    expect(sampleButton()).toBeNull();

    removeSample(FIRST.file);
    expect(sampleButton()).not.toBeNull();
  });

  it('is hidden when the Homeowner picks their own file', async () => {
    const { container } = render(<GuidedIntake />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const own = new File(['x'], 'mine.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [own] } });
    await screen.findByText('mine.jpg');
    expect(sampleButton()).toBeNull();
  });

  it('is not shown on Step 2 or Step 3', async () => {
    render(<GuidedIntake />);
    await tapSample(FIRST.file);
    next();
    await screen.findByRole('heading', { name: 'A few quick questions' });
    expect(sampleButton()).toBeNull();

    next();
    await screen.findByRole('heading', { name: 'Review and send' });
    expect(sampleButton()).toBeNull();
  });

  it('adds exactly one file, fetched from /samples/, through the normal validation', async () => {
    render(<GuidedIntake />);
    await tapSample(FIRST.file);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`/samples/${FIRST.file}`);
    expect(screen.getByText('1 of 5 photos')).toBeTruthy();
    // Scoped to the "Your photos" card: the desktop-only Live_Summary (hidden below lg) also
    // shows a thumbnail once its effect runs, and jsdom applies no CSS, so a page-wide count races.
    const photos = screen.getByRole('region', { name: 'Your photos' });
    expect(within(photos).getAllByRole('img')).toHaveLength(1);
  });

  it('does not add a file that fails validation (unsupported type)', async () => {
    fetchMock.mockImplementation(
      async () => fakeResponse(200, new Blob([], { type: 'text/plain' })),
    );
    render(<GuidedIntake />);
    fireEvent.click(screen.getByRole('button', { name: SAMPLE_BUTTON }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await waitFor(() => expect(sampleButton()).not.toBeNull());
    expect(screen.queryByText('1 of 5 photos')).toBeNull();
  });

  it('pre-selects the manifest answers on Step 2, and they can be changed or cleared', async () => {
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    removeSample(SAMPLE_MANIFEST[0].file);
    await tapSample(SECOND.file);
    next();
    await screen.findByRole('heading', { name: 'A few quick questions' });

    expect(location().value).toBe(SECOND.location);
    expect(duration().value).toBe(SECOND.duration);
    for (const extra of SECOND.extras) expect(checkbox(extra).checked).toBe(true);

    // Change the room.
    fireEvent.change(location(), { target: { value: 'Kitchen' } });
    expect(location().value).toBe('Kitchen');

    // Clear the duration with the empty option and untick an extra.
    fireEvent.change(duration(), { target: { value: '' } });
    expect(duration().value).toBe('');
    fireEvent.click(checkbox(SECOND.extras[0]));
    expect(checkbox(SECOND.extras[0]).checked).toBe(false);
  });

  it('pre-selects the first manifest entry answers (no extras) on first tap', async () => {
    render(<GuidedIntake />);
    await tapSample(FIRST.file);
    next();
    await screen.findByRole('heading', { name: 'A few quick questions' });
    expect(location().value).toBe(FIRST.location);
    expect(duration().value).toBe(FIRST.duration);
    expect(checkedBoxes()).toHaveLength(0);
  });

  it('selects no Safety_Chip', async () => {
    render(<GuidedIntake />);
    expect(checkedBoxes()).toHaveLength(0);
    await tapSample(FIRST.file);
    expect(checkedBoxes()).toHaveLength(0);
    expect(screen.queryByText(/call 911/)).toBeNull();
  });

  it('leaves the Safety_Group and Free_Text unchanged', async () => {
    render(<GuidedIntake />);
    fireEvent.click(checkbox('I smell gas'));
    const safetyBefore = checkedBoxes().map((c) => c.value);
    expect(safetyBefore).toHaveLength(1);

    // Type Free_Text on Step 2, then come back to Step 1 and use the sample.
    await tapSample(FIRST.file);
    next();
    await screen.findByRole('heading', { name: 'A few quick questions' });
    fireEvent.change(screen.getByLabelText(/Exactly where/), { target: { value: 'under the sink' } });
    back();
    await screen.findByRole('heading', { name: 'Safety check and photos' });
    removeSample(FIRST.file);
    await tapSample(SECOND.file);

    expect(checkedBoxes().map((c) => c.value)).toEqual(safetyBefore);

    next();
    await screen.findByRole('heading', { name: 'A few quick questions' });
    expect((screen.getByLabelText(/Exactly where/) as HTMLInputElement).value).toBe('under the sink');
    expect(location().value).toBe(SECOND.location);
  });

  it('rotates through the four samples in manifest order, then back to the wall hole', async () => {
    render(<GuidedIntake />);
    const order = ['wall-hole.jpeg', 'bathroom-tap.jpeg', 'garage-door.jpeg', 'siding.jpeg', 'wall-hole.jpeg'];
    expect(SAMPLE_MANIFEST.map((e) => e.file)).toEqual(order.slice(0, 4));
    for (let i = 0; i < order.length; i += 1) {
      await tapSample(order[i]);
      expect(fetchMock.mock.calls[i][0]).toBe(`/samples/${order[i]}`);
      removeSample(order[i]);
    }
  });

  it('on a failed fetch shows the message and changes nothing', async () => {
    fetchMock.mockImplementation(async () => fakeResponse(404));
    render(<GuidedIntake />);
    fireEvent.click(checkbox('I smell gas'));
    fireEvent.click(screen.getByRole('button', { name: SAMPLE_BUTTON }));

    expect(await screen.findByText(SAMPLE_FAILED_MESSAGE)).toBeTruthy();
    expect(SAMPLE_FAILED_MESSAGE).toBe(
      "We couldn't load the sample photo. Please add your own photo.",
    );
    expect(screen.queryByText('1 of 5 photos')).toBeNull();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    expect(sampleButton()).not.toBeNull();
    expect(checkedBoxes().map((c) => c.value)).toHaveLength(1);

    // Answers unchanged: no location chosen on Step 2 (Next is blocked without files, so
    // check the retry still starts from the first entry).
    fetchMock.mockImplementation(async () => okResponse());
    await tapSample(FIRST.file);
    expect(fetchMock.mock.calls.at(-1)?.[0]).toBe(`/samples/${FIRST.file}`);
  });

  it('on a network error shows the message and adds no file', async () => {
    fetchMock.mockImplementation(async () => {
      throw new TypeError('network down');
    });
    render(<GuidedIntake />);
    fireEvent.click(screen.getByRole('button', { name: SAMPLE_BUTTON }));
    expect(await screen.findByText(SAMPLE_FAILED_MESSAGE)).toBeTruthy();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });
});

describe('Sample_Button remembered rotation (hhi_sample)', () => {
  const KEY = 'hhi_sample';
  const fetchedFiles = () => fetchMock.mock.calls.map((c) => c[0]);

  it('continues the rotation after the component is unmounted and rendered again', async () => {
    const first = render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    first.unmount();

    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[1].file);
    expect(fetchedFiles()).toEqual([
      `/samples/${SAMPLE_MANIFEST[0].file}`,
      `/samples/${SAMPLE_MANIFEST[1].file}`,
    ]);
  });

  it('gives the wall hole after the last sample was remembered', async () => {
    window.localStorage.setItem(KEY, String(SAMPLE_MANIFEST.length - 1));
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
  });

  it('still loads the first sample and rotates in memory when getItem throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    removeSample(SAMPLE_MANIFEST[0].file);
    await tapSample(SAMPLE_MANIFEST[1].file);
    expect(screen.queryByText(SAMPLE_FAILED_MESSAGE)).toBeNull();
  });

  it('still loads the first sample and rotates in memory when setItem throws', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    removeSample(SAMPLE_MANIFEST[0].file);
    await tapSample(SAMPLE_MANIFEST[1].file);
    expect(screen.queryByText(SAMPLE_FAILED_MESSAGE)).toBeNull();
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('behaves as today when localStorage is missing', async () => {
    vi.stubGlobal('localStorage', undefined);
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    removeSample(SAMPLE_MANIFEST[0].file);
    await tapSample(SAMPLE_MANIFEST[1].file);
    expect(screen.queryByText(SAMPLE_FAILED_MESSAGE)).toBeNull();
  });

  it.each(['abc', '-1', '4', '1.5', ''])('starts at the wall hole when the stored value is %j', async (stored) => {
    window.localStorage.setItem(KEY, stored);
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    expect(window.localStorage.getItem(KEY)).toBe('0');
  });

  it('leaves the stored value unchanged after a failed fetch, then continues from it', async () => {
    window.localStorage.setItem(KEY, '1');
    fetchMock.mockImplementation(async () => fakeResponse(404));
    render(<GuidedIntake />);
    fireEvent.click(screen.getByRole('button', { name: SAMPLE_BUTTON }));
    expect(await screen.findByText(SAMPLE_FAILED_MESSAGE)).toBeTruthy();
    expect(window.localStorage.getItem(KEY)).toBe('1');

    fetchMock.mockImplementation(async () => okResponse());
    await tapSample(SAMPLE_MANIFEST[2].file);
    expect(window.localStorage.getItem(KEY)).toBe('2');
  });

  it('stores only the index number', async () => {
    render(<GuidedIntake />);
    await tapSample(SAMPLE_MANIFEST[0].file);
    removeSample(SAMPLE_MANIFEST[0].file);
    await tapSample(SAMPLE_MANIFEST[1].file);
    expect(window.localStorage.length).toBe(1);
    expect(window.localStorage.key(0)).toBe(KEY);
    expect(window.localStorage.getItem(KEY)).toBe('1');
  });
});
import type { DurationOption, ExtrasOption, LocationOption } from '@/types/intake';

export interface SampleEntry {
  file: 'wall-hole.jpeg' | 'bathroom-tap.jpeg' | 'garage-door.jpeg' | 'siding.jpeg';
  description: string;
  location: LocationOption;
  duration: DurationOption;
  extras: readonly ExtrasOption[];
}

export const SAMPLE_MANIFEST: readonly SampleEntry[] = [
  {
    file: 'wall-hole.jpeg',
    description: 'A large hole in the drywall next to an outlet',
    location: 'Living room',
    duration: 'Just noticed today',
    extras: [],
  },
  {
    file: 'bathroom-tap.jpeg',
    description: 'Corrosion and mineral stains around the base of a bathroom tap',
    location: 'Bathroom',
    duration: 'A month or more',
    extras: ['Water stain or damp patch'],
  },
  {
    file: 'garage-door.jpeg',
    description: 'A dented garage door panel, bent where two sections meet',
    location: 'Garage',
    duration: 'A few days',
    extras: [],
  },
  {
    file: 'siding.jpeg',
    description: 'Wavy, uneven siding boards above a window, circled in red',
    location: 'Outside (walls, yard or gutters)',
    duration: 'A few weeks',
    extras: ['After heavy rain or a storm'],
  },
];

/** Rotation in manifest order; wraps after the last entry. */
export function nextSampleIndex(previous: number | null, length: number): number {
  return previous === null ? 0 : (previous + 1) % length;
}

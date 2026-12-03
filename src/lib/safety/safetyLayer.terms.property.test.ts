import fc from 'fast-check';
import { describe, it } from 'vitest';
import { checkEmergency } from './safetyLayer';

const check = (text: string) =>
  checkEmergency({ contextAnswers: { location: text, duration: '', recentChanges: '' } });

const FIRE_HEAT_NEW = ['smoking', 'smoky', 'fire', 'flame', 'flames', 'sizzling', 'crackling', 'melted', 'burned smell', 'burnt smell'];
const FIRE_ELECTRIC_NEW = ['cord', 'extension cord', 'power strip', 'charger', 'heater', 'space heater', 'lamp', 'socket', 'fuse', 'circuit'];
const WATER_ELECTRIC_NEW = ['plug', 'wire', 'cord', 'power strip', 'switch', 'socket', 'fuse', 'breaker', 'appliance'];
const GAS_NEAR_NEW = ['stench', 'stink', 'sulfur', 'sulphur'];
const FILLER = ['the', 'a bit of', 'near', 'in the kitchen', 'there is', 'again'];

const fill = fc.constantFrom(...FILLER);
const arrange = (a: string, b: string, pre: string, mid: string, flip: boolean) =>
  flip ? `${pre} ${b} ${mid} ${a}` : `${pre} ${a} ${mid} ${b}`;

describe('Property: each new Run 8 detector term triggers near its partner word', () => {
  it('fire heat terms near an electrical word', () => {
    fc.assert(
      fc.property(fc.constantFrom(...FIRE_HEAT_NEW), fc.constantFrom('outlet', 'power strip', 'charger'), fill, fill, fc.boolean(), (h, e, p, m, f) => {
        const r = check(arrange(h, e, p, m, f));
        return r.isEmergency && r.triggeredCondition === 'ELECTRICAL_FIRE';
      }),
    );
  });
  it('electrical terms near a fire word', () => {
    fc.assert(
      fc.property(fc.constantFrom(...FIRE_ELECTRIC_NEW), fc.constantFrom('sparks', 'smoking', 'scorch marks'), fill, fill, fc.boolean(), (e, h, p, m, f) => {
        const r = check(arrange(h, e, p, m, f));
        return r.isEmergency && r.triggeredCondition === 'ELECTRICAL_FIRE';
      }),
    );
  });
  it('water electrical terms near a water word', () => {
    fc.assert(
      fc.property(fc.constantFrom(...WATER_ELECTRIC_NEW), fc.constantFrom('water', 'flood', 'puddle'), fill, fill, fc.boolean(), (e, w, p, m, f) => {
        const r = check(arrange(w, e, p, m, f));
        return r.isEmergency && (r.triggeredCondition === 'WATER_ELECTRICAL' || r.triggeredCondition === 'ELECTRICAL_FIRE');
      }),
    );
  });
  it('gas words near a gas smell word', () => {
    fc.assert(
      fc.property(fc.constantFrom('gas', 'propane'), fc.constantFrom('smell', 'leak', 'hiss', ...GAS_NEAR_NEW), fill, fill, fc.boolean(), (g, n, p, m, f) => {
        const r = check(arrange(g, n, p, m, f));
        return r.isEmergency && r.triggeredCondition === 'GAS_SMELL';
      }),
    );
  });
  it('carbon monoxide terms trigger', () => {
    fc.assert(
      fc.property(fc.constantFrom('monoxide', 'co detector', 'co sensor'), fill, fill, (c, p, m) => {
        const r = check(`${p} ${c} ${m}`);
        return r.isEmergency && r.triggeredCondition === 'CO_ALARM';
      }),
    );
  });
});
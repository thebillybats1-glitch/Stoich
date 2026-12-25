import type { DeckMeta, ReactionMechanism } from '../schema';
import { SUBSTITUTION_MECHANISMS } from './decks_substitution';
import { ELIMINATION_MECHANISMS } from './decks_elimination';
import { ADDITION_AND_EAS_MECHANISMS } from './decks_addition_eas';

export const ORGO_DECKS: readonly DeckMeta[] = [
  {
    id: 'sn2',
    name: 'SN2 Substitution',
    shortName: 'SN2',
    description: 'Concerted 180° backside nucleophilic displacement & Walden inversion.',
  },
  {
    id: 'sn1',
    name: 'SN1 Solvolysis',
    shortName: 'SN1',
    description: 'Carbocation ionization, 1,2-hydride shifts, and racemic capture.',
  },
  {
    id: 'e2',
    name: 'E2 Elimination',
    shortName: 'E2',
    description: '3-arrow anti-periplanar elimination, Zaitsev vs Hofmann & chair rings.',
  },
  {
    id: 'e1',
    name: 'E1 Elimination',
    shortName: 'E1',
    description: 'Unimolecular carbocation formation & Zaitsev alcohol dehydration.',
  },
  {
    id: 'addition',
    name: 'Alkene Addition',
    shortName: 'Alkene +',
    description: 'Markovnikov HBr/H2O, cyclic bromonium anti-addition & 1e⁻ radical HBr.',
  },
  {
    id: 'eas',
    name: 'Aromatic EAS',
    shortName: 'EAS',
    description: 'Bromination, nitration, Friedel-Crafts acylation & para resonance.',
  },
];

export const ALL_MECHANISMS: readonly ReactionMechanism[] = [
  ...SUBSTITUTION_MECHANISMS,
  ...ELIMINATION_MECHANISMS,
  ...ADDITION_AND_EAS_MECHANISMS,
];

export const MECHANISM_BY_ID: Readonly<Record<string, ReactionMechanism>> =
  Object.fromEntries(ALL_MECHANISMS.map((m) => [m.id, m]));

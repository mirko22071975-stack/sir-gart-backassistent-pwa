/** Funktionsfreigaben nach Tarif. In der Pilotphase ist alles frei. */
export const PILOT = true
export type Tier = 'free' | 'plus' | 'premium'
export type Feature = 'mehrere-starter' | 'planer' | 'rechner' | 'pizza' | 'rezepte-alle' | 'tagebuch-unbegrenzt' | 'vorrat' | 'einkauf' | 'kosten' | 'ki' | 'cloud'
const NEEDS: Record<Feature, Tier> = {
  'mehrere-starter': 'plus', planer: 'plus', rechner: 'plus', pizza: 'plus', 'rezepte-alle': 'plus', 'tagebuch-unbegrenzt': 'plus',
  vorrat: 'plus', einkauf: 'plus', kosten: 'plus', ki: 'premium', cloud: 'premium',
}
const RANK: Record<Tier, number> = { free: 0, plus: 1, premium: 2 }
export const can = (f: Feature, tier: Tier = 'free', pilot = PILOT) => pilot || RANK[tier] >= RANK[NEEDS[f]]

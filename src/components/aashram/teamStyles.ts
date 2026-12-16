/* Full class strings so Tailwind keeps them in the build. */
export const TEAM_CARD: Record<string, string> = {
  red: 'bg-team-red text-team-red-ink',
  orange: 'bg-team-orange text-team-orange-ink',
  yellow: 'bg-team-yellow text-team-yellow-ink',
  green: 'bg-team-green text-team-green-ink',
  'sky-blue': 'bg-team-sky-blue text-team-sky-blue-ink',
  'navy-blue': 'bg-team-navy-blue text-team-navy-blue-ink',
  purple: 'bg-team-purple text-team-purple-ink',
  pink: 'bg-team-pink text-team-pink-ink',
};

/* Pills use the same colour pairs. */
export const TEAM_SOFT: Record<string, string> = TEAM_CARD;

export const TEAM_DOT: Record<string, string> = {
  red: 'bg-team-red',
  orange: 'bg-team-orange',
  yellow: 'bg-team-yellow',
  green: 'bg-team-green',
  'sky-blue': 'bg-team-sky-blue',
  'navy-blue': 'bg-team-navy-blue',
  purple: 'bg-team-purple',
  pink: 'bg-team-pink',
};

/* Divider colour that suits each team's text colour. */
export const TEAM_RULE: Record<string, string> = {
  red: 'border-white/35',
  orange: 'border-black/20',
  yellow: 'border-black/20',
  green: 'border-white/35',
  'sky-blue': 'border-black/20',
  'navy-blue': 'border-white/35',
  purple: 'border-white/35',
  pink: 'border-black/20',
};

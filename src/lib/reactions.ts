export const REACTIONS = [
  { key: 'salute', emoji: '🫡', label: 'Salute' },
  { key: 'fire', emoji: '🔥', label: 'Fire' },
  { key: 'laugh', emoji: '😂', label: 'Laugh' },
  { key: 'star', emoji: '⭐', label: 'Great post' },
  { key: 'boom', emoji: '💥', label: 'Boom' },
] as const;

export type ReactionKey = (typeof REACTIONS)[number]['key'];
export const isReaction = (k: string): k is ReactionKey => REACTIONS.some((r) => r.key === k);

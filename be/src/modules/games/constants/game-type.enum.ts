/**
 * Enum cho 12 loại game.
 */
export enum GameType {
  QUIZ = 'quiz',
  FILL_BLANK = 'fill_blank',
  MATCH = 'match',
  SEQUENCE = 'sequence',
  HOTSPOT = 'hotspot',
  LABEL_IMAGE = 'label_image',
  MEMORY_FLIP = 'memory_flip',
  WORD_SCRAMBLE = 'word_scramble',
  CROSSWORD = 'crossword',
  SWIPE = 'swipe',
  BRANCHING = 'branching',
  TIMED_SPRINT = 'timed_sprint',
}

/** Giá trị mặc định */
export const GAME_DEFAULTS = {
  PASSING_SCORE: 70,
  MAX_ATTEMPTS: 3,
} as const;

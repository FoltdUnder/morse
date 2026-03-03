/* Game */
export const START_LIVES = 3;

/* Radar */
export const ROTATION_SPEED = 3;

/* Input */
export const DOT_THRESHOLD_MS = 180; // < = dot, > = dash (tune later)
export const LETTER_THRESHOLD_MS = DOT_THRESHOLD_MS * 3;
export const MAX_PRESS_MS = 2000;    // safety clamp (optional)

/* Audio */
export const AUDIO_INPUT_VOLUME = 0.05;
export const AUDIO_AMBIENCE_VOLUME = 0.015;
export const AUDIO_SHIP_FOUND_VOLUME = 0.02;
export const AUDIO_WRONG_INPUT_VOLUME = 0.2;

export const ROOM_CODE_MIN_LENGTH = 4;
export const ROOM_CODE_MAX_LENGTH = 6;
export const PARTICIPANT_NAME_MAX_LENGTH = 40;

const ROOM_CODE_PATTERN = new RegExp(
  `^[A-Z0-9]{${ROOM_CODE_MIN_LENGTH},${ROOM_CODE_MAX_LENGTH}}$`,
);

/**
 * Normalizes a room code by trimming whitespace, removing internal spaces,
 * and converting letters to uppercase. Invalid symbols are intentionally kept
 * so `isValidRoomCode` can reject malformed input explicitly.
 */
export function normalizeRoomCode(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

/**
 * Validates that a room code consists of 4–6 alphanumeric characters (A–Z, 0–9).
 */
export function isValidRoomCode(value: string): boolean {
  const normalized = normalizeRoomCode(value);
  return ROOM_CODE_PATTERN.test(normalized);
}

/**
 * Normalizes a participant's display name by trimming and collapsing
 * consecutive whitespace characters into single spaces.
 */
export function normalizeParticipantName(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/**
 * Validates that a normalized participant name is non-empty and within
 * `PARTICIPANT_NAME_MAX_LENGTH`.
 */
export function isValidParticipantName(value: string): boolean {
  const normalized = normalizeParticipantName(value);
  return (
    normalized.length >= 1 && normalized.length <= PARTICIPANT_NAME_MAX_LENGTH
  );
}

/**
 * Generates a random 4-digit room code in the range "1000"–"9999".
 */
export function generateRandomRoomCode(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const buffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buffer);
    const code = 1000 + (buffer[0] % 9000);
    return String(code);
  }

  const code = 1000 + Math.floor(Math.random() * 9000);
  return String(code);
}

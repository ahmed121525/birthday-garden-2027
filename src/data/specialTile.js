/**
 * SPECIAL DAY CONTENT
 * -------------------
 * The special-day virtue/password and loading lines are drafted. Add the final
 * letter and five custom incorrect-attempt messages in the fields below.
 */
export const specialTile = {
  id: 'birthday-keepsake',
  label: 'For your day',
  title: 'Benevolence',
  flower: '❈',
  flowerColor: '#d6ad70',
  petalCount: 8,
  color: '#7f2638',
  tint: 'rgba(111, 35, 54, .24)',
  password: 'benevolence', // The special-day virtue/password, drafted for this experience.
  loadingLines: [
    'Some days deserve more than a date on a calendar.',
    'Some people make the ordinary world feel like a place worth keeping.',
  ],
  letter: 'Your final letter will be placed here.\n\nReplace this text with the complete birthday letter.',
  incorrectMessages: [
    '', // Attempt 1: add your custom response.
    '', // Attempt 2: add your custom response.
    '', // Attempt 3: add your custom response.
    '', // Attempt 4: add your custom response.
    '', // Attempt 5: add your custom response.
  ],
};

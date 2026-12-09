export const CARD_NOTE_CHIPS = ['Extra Spicy', 'Less Spicy', 'No Onion', 'No Garlic', 'Extra Gravy', 'Dry'];

export const NOTE_ICONS = { 'Extra Spicy': '🌶️', 'Less Spicy': '🥛', 'No Onion': '🧅', 'No Garlic': '🧄', 'Extra Gravy': '🍲', Dry: '🍳' };

export const cartTotal = (items) => items.reduce((sum, i) => sum + parseFloat(i.price) * i.quantity, 0);

/** Add the chip to the note, or remove it when already present. */
export function toggleNoteChip(current, chip) {
  if (current.includes(chip)) {
    return current
      .replace(chip, '')
      .replace(/,\s*,/g, ',')
      .replace(/^,\s*|,\s*$/g, '')
      .trim();
  }
  return current ? `${current}, ${chip}` : chip;
}

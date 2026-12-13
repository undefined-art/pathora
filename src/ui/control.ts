import { themed } from '@ui/theme';
import { font, radius, space, TOUCH } from '@ui/tokens';

// shared by everything you can tap: Button, Chip, Segmented
export const useControl = themed((color) => ({
  box: { minHeight: TOUCH, minWidth: TOUCH, paddingHorizontal: space.md + 2, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: font.md, fontWeight: '600', color: color.text, textAlign: 'center' },
  selected: { backgroundColor: color.accent, borderColor: color.accent },
  selectedLabel: { color: color.onAccent },
  pressed: { opacity: 0.45 },
}));

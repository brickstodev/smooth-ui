import { SUI_BUTTON_SIZE } from '../types/sui-button.type';
import { SUI_ICON_SIZE } from '../types/sui-icon.type';

export const SUI_BUTTON_ICON_SIZE = {
  sm: 'sm',
  md: 'md',
  lg: 'md',
} satisfies Readonly<Record<SUI_BUTTON_SIZE, SUI_ICON_SIZE>>;

export const SUI_BUTTON_LOADING_LABEL = 'Loading';

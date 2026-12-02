import * as publicApi from './index';
import type { SUI_BUTTON_SHAPE, SUI_BUTTON_SIZE, SUI_BUTTON_TYPE, SUI_BUTTON_VARIANT, SUI_ICON_NAME, SUI_ICON_SIZE, SUI_THEME } from './index';

describe('public API (src/index.ts)', () => {
  it('exports exactly SUI_ICON_NAMES, SuiButtonComponent, SuiIconComponent, SuiThemeService and SuiThemeToggleComponent at runtime', () => {
    expect(Object.keys(publicApi).sort()).toEqual(['SUI_ICON_NAMES', 'SuiButtonComponent', 'SuiIconComponent', 'SuiThemeService', 'SuiThemeToggleComponent']);
    expect(publicApi.SuiButtonComponent).toBeTypeOf('function');
    expect(publicApi.SuiIconComponent).toBeTypeOf('function');
    expect(publicApi.SuiThemeToggleComponent).toBeTypeOf('function');
    expect(publicApi.SuiThemeService).toBeTypeOf('function');
    expect(publicApi.SUI_ICON_NAMES).toHaveLength(79);
  });

  it('exports the SUI_THEME type', () => {
    const theme: SUI_THEME = 'dark';
    expect(theme).toBe('dark');
  });

  it('exports the SUI_ICON_NAME and SUI_ICON_SIZE types', () => {
    const name: SUI_ICON_NAME = 'search';
    const size: SUI_ICON_SIZE = 'md';
    expect(publicApi.SUI_ICON_NAMES).toContain(name);
    expect(size).toBe('md');
  });

  it('exports the SUI_BUTTON_VARIANT, SUI_BUTTON_SIZE, SUI_BUTTON_SHAPE and SUI_BUTTON_TYPE types', () => {
    const variant: SUI_BUTTON_VARIANT = 'primary';
    const size: SUI_BUTTON_SIZE = 'md';
    const shape: SUI_BUTTON_SHAPE = 'pill';
    const type: SUI_BUTTON_TYPE = 'submit';
    expect([variant, size, shape, type]).toEqual(['primary', 'md', 'pill', 'submit']);
  });
});

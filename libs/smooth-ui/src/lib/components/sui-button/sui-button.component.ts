import { booleanAttribute, Component, computed, effect, input, InputSignal, InputSignalWithTransform, isDevMode, linkedSignal, Signal, WritableSignal } from '@angular/core';
import { EventPhase } from '@angular/core/primitives/event-dispatch';
import { SUI_BUTTON_ICON_SIZE, SUI_BUTTON_LOADING_LABEL } from '../../constants/sui-button';
import { SUI_BUTTON_SHAPE, SUI_BUTTON_SIZE, SUI_BUTTON_TYPE, SUI_BUTTON_VARIANT } from '../../types/sui-button.type';
import { SUI_ICON_NAME, SUI_ICON_SIZE } from '../../types/sui-icon.type';
import { SuiIconComponent } from '../sui-icon/sui-icon.component';

@Component({
  selector: 'sui-button',
  imports: [SuiIconComponent],
  templateUrl: './sui-button.component.html',
  styleUrl: './sui-button.component.scss',
  host: {
    '[class.sui-button--full-width]': 'fullWidth()',
  },
})
export class SuiButtonComponent {
  private readonly _isNameless: Signal<boolean> = computed<boolean>(() => !this.hasText() && this.ariaLabel().trim() === '');
  private readonly _loadingLabel: Signal<string> = computed<string>(() => this.loadingLabel().trim() || SUI_BUTTON_LOADING_LABEL);
  public readonly label: InputSignal<string> = input<string>('');
  public readonly variant: InputSignal<SUI_BUTTON_VARIANT> = input<SUI_BUTTON_VARIANT>('primary');
  public readonly size: InputSignal<SUI_BUTTON_SIZE> = input<SUI_BUTTON_SIZE>('md');
  public readonly shape: InputSignal<SUI_BUTTON_SHAPE> = input<SUI_BUTTON_SHAPE>('normal');
  public readonly type: InputSignal<SUI_BUTTON_TYPE> = input<SUI_BUTTON_TYPE>('button');
  public readonly iconStart: InputSignal<SUI_ICON_NAME | null> = input<SUI_ICON_NAME | null>(null);
  public readonly iconEnd: InputSignal<SUI_ICON_NAME | null> = input<SUI_ICON_NAME | null>(null);
  public readonly fullWidth: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(false, { transform: booleanAttribute });
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(false, { transform: booleanAttribute });
  public readonly loading: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(false, { transform: booleanAttribute });
  public readonly ariaLabel: InputSignal<string> = input<string>('');
  public readonly loadingLabel: InputSignal<string> = input<string>('');
  // Disabled wins over loading: no spinner, no aria-busy, no announcement.
  protected readonly isLoading: Signal<boolean> = computed<boolean>(() => this.loading() && !this.disabled());
  // Announces only on a false -> true transition: not when born loading (SSR/hydration), not on end,
  // and not again when loadingLabel changes mid-load (previous.source is still true).
  protected readonly announcement: WritableSignal<string> = linkedSignal<boolean, string>({
    source: this.isLoading,
    computation: (loading: boolean, previous?: { source: boolean; value: string }): string => {
      if (!loading || previous === undefined) return '';
      return previous.source ? previous.value : this._loadingLabel();
    },
  });
  protected readonly hasText: Signal<boolean> = computed<boolean>(() => this.label().trim() !== '');
  // The visible text is the name; ariaLabel only names a button without text, to avoid a name/text mismatch.
  protected readonly ariaLabelAttr: Signal<string | null> = computed<string | null>(() => (this.hasText() ? null : this.ariaLabel().trim() || null));
  protected readonly iconSize: Signal<SUI_ICON_SIZE> = computed<SUI_ICON_SIZE>(() => SUI_BUTTON_ICON_SIZE[this.size()]);
  protected readonly classes: Signal<string> = computed<string>(
    () => `sui-button sui-button--${this.variant()} sui-button--${this.size()} sui-button--${this.shape()}${this.isLoading() ? ' sui-button--loading' : ''}`,
  );

  constructor() {
    effect(() => {
      if (isDevMode() && this._isNameless()) {
        console.warn('[sui-button] The button has no accessible name: set a label or an ariaLabel.');
      }
    });
  }

  // Loading keeps the button focusable, so the click (and the implicit submit it carries) is cancelled here
  // and stopped before it bubbles to the host, where the app listens.
  protected onClick(event: Event): void {
    if (this.disabled() || this.loading()) {
      event.stopImmediatePropagation();
      // A replayed click already ran its default action and Angular makes preventDefault() throw on it.
      if (event.eventPhase !== EventPhase.REPLAY) event.preventDefault();
    }
  }
}

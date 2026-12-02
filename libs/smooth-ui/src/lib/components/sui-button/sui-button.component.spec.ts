import { Component, signal, WritableSignal } from '@angular/core';
import { EventPhase } from '@angular/core/primitives/event-dispatch';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SUI_BUTTON_SHAPE, SUI_BUTTON_SIZE, SUI_BUTTON_TYPE, SUI_BUTTON_VARIANT } from '../../types/sui-button.type';
import { SuiButtonComponent } from './sui-button.component';

@Component({
  selector: 'sui-button-form-test-host',
  imports: [SuiButtonComponent],
  template: `
    <form (submit)="onSubmit($event)" (reset)="resets = resets + 1">
      <sui-button label="Default" />
      <sui-button label="Submit" type="submit" />
      <sui-button label="Reset" type="reset" />
    </form>
  `,
})
class ButtonFormHostComponent {
  public submits = 0;
  public resets = 0;

  public onSubmit(event: Event): void {
    // jsdom does not implement native form submission.
    event.preventDefault();
    this.submits = this.submits + 1;
  }
}

@Component({
  selector: 'sui-button-full-width-test-host',
  imports: [SuiButtonComponent],
  template: `<sui-button label="Save" fullWidth />`,
})
class ButtonFullWidthHostComponent {}

@Component({
  selector: 'sui-button-state-test-host',
  imports: [SuiButtonComponent],
  template: `
    <form (submit)="onSubmit($event)" (reset)="resets = resets + 1">
      <sui-button label="Save" iconStart="plus" iconEnd="arrow-right" [type]="type()" [disabled]="disabled()" [loading]="loading()" (click)="clicks = clicks + 1" />
    </form>
  `,
})
class ButtonStateHostComponent {
  public readonly type: WritableSignal<SUI_BUTTON_TYPE> = signal<SUI_BUTTON_TYPE>('button');
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly loading: WritableSignal<boolean> = signal<boolean>(false);
  public clicks = 0;
  public submits = 0;
  public resets = 0;

  public onSubmit(event: Event): void {
    event.preventDefault();
    this.submits = this.submits + 1;
  }
}

@Component({
  selector: 'sui-button-disabled-attribute-test-host',
  imports: [SuiButtonComponent],
  template: `
    <sui-button label="Bare" disabled />
    <sui-button label="Bound" [disabled]="false" />
  `,
})
class ButtonDisabledAttributeHostComponent {}

@Component({
  selector: 'sui-button-pair-test-host',
  imports: [SuiButtonComponent],
  template: `
    <sui-button label="Save" [loading]="loading()" />
    <sui-button label="Send" loadingLabel="Sending" [loading]="loading()" />
  `,
})
class ButtonPairHostComponent {
  public readonly loading: WritableSignal<boolean> = signal<boolean>(false);
}

function buttons(element: HTMLElement): HTMLButtonElement[] {
  return Array.from(element.querySelectorAll('button'));
}

function buttonByText(element: HTMLElement, text: string): HTMLButtonElement | undefined {
  return buttons(element).find((button: HTMLButtonElement) => button.textContent?.trim() === text);
}

describe('SuiButtonComponent', () => {
  let fixture: ComponentFixture<SuiButtonComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(SuiButtonComponent);
    element = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a single native button with the label text and type button by default', async () => {
    fixture.componentRef.setInput('label', 'Save');
    await fixture.whenStable();

    expect(buttons(element)).toHaveLength(1);
    expect(buttons(element)[0].textContent?.trim()).toBe('Save');
    expect(buttons(element)[0].getAttribute('type')).toBe('button');
    expect(element.querySelector('.sui-button__label')?.textContent).toBe('Save');
  });

  it('updates the text and type without recreating the fixture', async () => {
    fixture.componentRef.setInput('label', 'Save');
    await fixture.whenStable();
    const button: HTMLButtonElement = buttons(element)[0];

    fixture.componentRef.setInput('label', 'Send');
    fixture.componentRef.setInput('type', 'submit');
    await fixture.whenStable();

    expect(buttons(element)[0]).toBe(button);
    expect(button.textContent?.trim()).toBe('Send');
    expect(button.getAttribute('type')).toBe('submit');
  });

  it.each(['', '   '])('uses the trimmed ariaLabel as the name when the label is %j', async (label: string) => {
    fixture.componentRef.setInput('label', label);
    fixture.componentRef.setInput('ariaLabel', ' Close ');
    await fixture.whenStable();

    expect(buttons(element)[0].getAttribute('aria-label')).toBe('Close');
    expect(element.querySelector('.sui-button__label')).toBeNull();
  });

  it('ignores ariaLabel when there is visible text', async () => {
    fixture.componentRef.setInput('label', 'Save');
    fixture.componentRef.setInput('ariaLabel', 'Close');
    await fixture.whenStable();

    expect(buttons(element)[0].hasAttribute('aria-label')).toBe(false);
  });

  it('warns in development when the button has no accessible name', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    fixture.componentRef.setInput('label', '   ');
    await fixture.whenStable();

    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('sui-button');
  });

  it.each([
    ['label', 'Save'],
    ['ariaLabel', 'Close'],
  ])('does not warn when %s gives the button a name', async (input: string, value: string) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    fixture.componentRef.setInput(input, value);
    await fixture.whenStable();

    expect(warn).not.toHaveBeenCalled();
  });
});

describe('SuiButtonComponent appearance', () => {
  let fixture: ComponentFixture<SuiButtonComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SuiButtonComponent);
    element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('label', 'Save');
    await fixture.whenStable();
  });

  it('has the default variant, size and shape classes and is not full width', () => {
    const button: HTMLButtonElement = buttons(element)[0];

    expect(button.classList).toContain('sui-button');
    expect(button.classList).toContain('sui-button--primary');
    expect(button.classList).toContain('sui-button--md');
    expect(button.classList).toContain('sui-button--normal');
    expect(element.classList).not.toContain('sui-button--full-width');
  });

  it('updates the button and host classes without recreating the fixture', async () => {
    const button: HTMLButtonElement = buttons(element)[0];

    fixture.componentRef.setInput('variant', 'danger');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('shape', 'pill');
    fixture.componentRef.setInput('fullWidth', true);
    await fixture.whenStable();

    expect(buttons(element)[0]).toBe(button);
    expect(button.className).toBe('sui-button sui-button--danger sui-button--lg sui-button--pill');
    expect(element.classList).toContain('sui-button--full-width');

    fixture.componentRef.setInput('fullWidth', false);
    await fixture.whenStable();

    expect(element.classList).not.toContain('sui-button--full-width');
  });

  it('renders no icon by default', () => {
    expect(element.querySelector('sui-icon')).toBeNull();
  });

  it('renders decorative icons before and after the text', async () => {
    fixture.componentRef.setInput('iconStart', 'plus');
    fixture.componentRef.setInput('iconEnd', 'arrow-right');
    await fixture.whenStable();

    const content: Element[] = Array.from(buttons(element)[0].querySelectorAll('sui-icon, .sui-button__label'));
    expect(content.map((node: Element) => node.tagName.toLowerCase())).toEqual(['sui-icon', 'span', 'sui-icon']);
    for (const icon of Array.from(element.querySelectorAll('sui-icon'))) {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it.each([
    ['sm', 'sui-icon--sm'],
    ['md', 'sui-icon--md'],
    ['lg', 'sui-icon--md'],
  ])('uses the %s button size to give the icons %s', async (size: string, iconClass: string) => {
    fixture.componentRef.setInput('size', size);
    fixture.componentRef.setInput('iconStart', 'plus');
    fixture.componentRef.setInput('iconEnd', 'arrow-right');
    await fixture.whenStable();

    const icons: Element[] = Array.from(element.querySelectorAll('sui-icon'));
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon.classList).toContain(iconClass);
    }
  });

  it('rejects values outside the closed sets at compile time', () => {
    // @ts-expect-error 'link' is not a variant.
    const variant: SUI_BUTTON_VARIANT = 'link';
    // @ts-expect-error 'xl' is not a size.
    const size: SUI_BUTTON_SIZE = 'xl';
    // @ts-expect-error 'rounded' is not a shape.
    const shape: SUI_BUTTON_SHAPE = 'rounded';
    // @ts-expect-error 'submit ' is not a type.
    const type: SUI_BUTTON_TYPE = 'submit ';
    // @ts-expect-error 'not-an-icon' is not an icon name.
    const iconStart: ReturnType<SuiButtonComponent['iconStart']> = 'not-an-icon';
    // @ts-expect-error 'not-an-icon' is not an icon name.
    const iconEnd: ReturnType<SuiButtonComponent['iconEnd']> = 'not-an-icon';

    expect([variant, size, shape, type, iconStart, iconEnd]).toHaveLength(6);
  });
});

describe('SuiButtonComponent with the fullWidth attribute', () => {
  it('sets the full-width class on the host from the bare attribute', async () => {
    const fixture: ComponentFixture<ButtonFullWidthHostComponent> = TestBed.createComponent(ButtonFullWidthHostComponent);
    await fixture.whenStable();

    const host: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('sui-button');
    expect(host?.classList).toContain('sui-button--full-width');
  });
});

describe('SuiButtonComponent in a form', () => {
  let fixture: ComponentFixture<ButtonFormHostComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ButtonFormHostComponent);
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('does not submit the form with the default type', () => {
    buttonByText(element, 'Default')?.click();

    expect(fixture.componentInstance.submits).toBe(0);
    expect(fixture.componentInstance.resets).toBe(0);
  });

  it('submits the form with type submit', () => {
    buttonByText(element, 'Submit')?.click();

    expect(fixture.componentInstance.submits).toBe(1);
  });

  it('resets the form with type reset', () => {
    buttonByText(element, 'Reset')?.click();

    expect(fixture.componentInstance.resets).toBe(1);
    expect(fixture.componentInstance.submits).toBe(0);
  });
});

describe('SuiButtonComponent disabled and loading', () => {
  let fixture: ComponentFixture<ButtonStateHostComponent>;
  let host: ButtonStateHostComponent;
  let element: HTMLElement;
  let button: HTMLButtonElement;

  async function set(state: { type?: SUI_BUTTON_TYPE; disabled?: boolean; loading?: boolean }): Promise<void> {
    if (state.type !== undefined) host.type.set(state.type);
    if (state.disabled !== undefined) host.disabled.set(state.disabled);
    if (state.loading !== undefined) host.loading.set(state.loading);
    await fixture.whenStable();
  }

  function clickEvent(): MouseEvent {
    return new MouseEvent('click', { bubbles: true, cancelable: true });
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(ButtonStateHostComponent);
    host = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    button = buttons(element)[0];
  });

  it('reaches the host click listener when idle', () => {
    button.click();

    expect(host.clicks).toBe(1);
  });

  it.each(['submit', 'reset'] as const)('blocks clicks and %s while disabled', async (type: SUI_BUTTON_TYPE) => {
    await set({ type, disabled: true });

    button.click();
    element.querySelector('.sui-button__label')?.dispatchEvent(clickEvent());

    expect(button.disabled).toBe(true);
    expect(host.clicks).toBe(0);
    expect(host.submits).toBe(0);
    expect(host.resets).toBe(0);
  });

  it('shows the spinner and keeps the text and icons while loading', async () => {
    await set({ loading: true });

    expect(element.querySelector('.sui-button__spinner')?.getAttribute('aria-hidden')).toBe('true');
    expect(element.querySelector('.sui-button__label')?.textContent).toBe('Save');
    expect(element.querySelectorAll('sui-icon')).toHaveLength(2);
    expect(button.classList).toContain('sui-button--loading');
  });

  it('stays enabled and focusable but busy while loading', async () => {
    await set({ loading: true });

    expect(button.disabled).toBe(false);
    expect(button.getAttribute('tabindex')).not.toBe('-1');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent?.trim()).toBe('Save');
  });

  it('cancels the click while loading', async () => {
    await set({ loading: true });
    const event: MouseEvent = clickEvent();

    button.dispatchEvent(event);
    element.querySelector('.sui-button__label')?.dispatchEvent(clickEvent());

    expect(event.defaultPrevented).toBe(true);
    expect(host.clicks).toBe(0);
  });

  it.each(['submit', 'reset'] as const)('does not %s the form while loading', async (type: SUI_BUTTON_TYPE) => {
    await set({ type, loading: true });

    button.click();

    expect(host.submits).toBe(0);
    expect(host.resets).toBe(0);
    expect(host.clicks).toBe(0);
  });

  describe('with a replayed click', () => {
    let preventDefault: ReturnType<typeof vi.fn>;
    let consoleError: ReturnType<typeof vi.spyOn>;

    // withEventReplay() marks replayed events with EventPhase.REPLAY and makes preventDefault() throw.
    function replayedClickEvent(): MouseEvent {
      const event: MouseEvent = clickEvent();
      Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
      Object.defineProperty(event, 'preventDefault', { value: preventDefault });
      return event;
    }

    beforeEach(() => {
      preventDefault = vi.fn(() => {
        throw new Error('preventDefault() on a replayed event');
      });
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it.each([{ loading: true }, { disabled: true }])('stops it without preventDefault() when %o', async (state: { disabled?: boolean; loading?: boolean }) => {
      await set(state);

      button.dispatchEvent(replayedClickEvent());

      expect(host.clicks).toBe(0);
      expect(preventDefault).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    });

    it('reaches the host click listener when idle', () => {
      button.dispatchEvent(replayedClickEvent());

      expect(host.clicks).toBe(1);
      expect(preventDefault).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    });
  });

  it('lets disabled win over loading', async () => {
    await set({ disabled: true, loading: true });

    expect(button.disabled).toBe(true);
    expect(element.querySelector('.sui-button__spinner')).toBeNull();
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.classList).not.toContain('sui-button--loading');
  });

  it('keeps focus on the same button when loading ends', async () => {
    button.focus();
    await set({ loading: true });
    await set({ loading: false });

    expect(buttons(element)[0]).toBe(button);
    expect(document.activeElement).toBe(button);
    expect(element.querySelector('.sui-button__spinner')).toBeNull();
    expect(button.hasAttribute('aria-busy')).toBe(false);

    button.click();

    expect(host.clicks).toBe(1);
  });

  it('does not move focus to another element when disabled while focused', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    button.focus();
    focus.mockClear();

    await set({ disabled: true });

    expect(buttons(element)[0]).toBe(button);
    expect(focus).not.toHaveBeenCalled();
    expect([button, document.body]).toContain(document.activeElement);
    focus.mockRestore();
  });
});

describe('SuiButtonComponent born loading', () => {
  it('renders the spinner and the loading class from the first render', async () => {
    const fixture: ComponentFixture<SuiButtonComponent> = TestBed.createComponent(SuiButtonComponent);
    fixture.componentRef.setInput('label', 'Save');
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.sui-button__spinner')).not.toBeNull();
    expect(element.querySelector('.sui-button__label')?.textContent).toBe('Save');
    expect(buttons(element)[0].classList).toContain('sui-button--loading');
    expect(buttons(element)[0].getAttribute('aria-busy')).toBe('true');
  });
});

describe('SuiButtonComponent with the disabled attribute', () => {
  it('disables the button from the bare attribute but not from false', async () => {
    const fixture: ComponentFixture<ButtonDisabledAttributeHostComponent> = TestBed.createComponent(ButtonDisabledAttributeHostComponent);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(buttonByText(element, 'Bare')?.disabled).toBe(true);
    expect(buttonByText(element, 'Bound')?.disabled).toBe(false);
  });
});

describe('SuiButtonComponent loading announcement', () => {
  let fixture: ComponentFixture<SuiButtonComponent>;
  let element: HTMLElement;

  function status(): HTMLElement | null {
    return element.querySelector('[role="status"]');
  }

  async function set(inputs: Record<string, unknown>): Promise<void> {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(SuiButtonComponent);
    element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('label', 'Save');
  });

  it('always renders an empty status region as a sibling of the button', async () => {
    await fixture.whenStable();

    expect(status()?.textContent?.trim()).toBe('');
    expect(status()?.classList).toContain('sui-button__status');
    expect(buttons(element)[0].contains(status())).toBe(false);
  });

  it('does not announce when born loading', async () => {
    await set({ loading: true });

    expect(status()?.textContent?.trim()).toBe('');
  });

  it('announces once on start, ignores label changes while loading and clears on end', async () => {
    await fixture.whenStable();

    await set({ loading: true });
    expect(status()?.textContent?.trim()).toBe('Loading');

    await set({ loadingLabel: 'Saving' });
    expect(status()?.textContent?.trim()).toBe('Loading');

    await set({ loading: false });
    expect(status()?.textContent?.trim()).toBe('');

    await set({ loadingLabel: '' });
    await set({ loading: true });
    expect(status()?.textContent?.trim()).toBe('Loading');
  });

  it.each([
    ['Saving', 'Saving'],
    ['', 'Loading'],
    ['  ', 'Loading'],
  ])('announces loadingLabel %j as %s', async (loadingLabel: string, expected: string) => {
    await set({ loadingLabel });
    await set({ loading: true });

    expect(status()?.textContent?.trim()).toBe(expected);
  });

  it('does not announce while disabled and announces once when only loading remains', async () => {
    await set({ disabled: true, loading: true });
    expect(status()?.textContent?.trim()).toBe('');

    await set({ disabled: false });
    expect(status()?.textContent?.trim()).toBe('Loading');
  });

  it('gives each button its own announcement', async () => {
    const pair: ComponentFixture<ButtonPairHostComponent> = TestBed.createComponent(ButtonPairHostComponent);
    await pair.whenStable();

    pair.componentInstance.loading.set(true);
    await pair.whenStable();

    const regions: string[] = Array.from((pair.nativeElement as HTMLElement).querySelectorAll('[role="status"]')).map((region: Element) => region.textContent?.trim() ?? '');
    expect(regions).toEqual(['Loading', 'Sending']);
  });
});

// Computed styles from the component stylesheet, as jsdom resolves them (no layout, so sizes are not measurable).
describe('SuiButtonComponent styles', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    const fixture: ComponentFixture<SuiButtonComponent> = TestBed.createComponent(SuiButtonComponent);
    fixture.componentRef.setInput('label', 'Save');
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('lets only the native button take pointer events, not the host corners', () => {
    expect(getComputedStyle(element).pointerEvents).toBe('none');
    expect(getComputedStyle(buttons(element)[0]).pointerEvents).toBe('auto');
  });

  it('sizes the spinner with its border included', () => {
    const spinner: Element | null = element.querySelector('.sui-button__spinner');

    expect(spinner).not.toBeNull();
    expect(spinner && getComputedStyle(spinner).boxSizing).toBe('border-box');
  });
});

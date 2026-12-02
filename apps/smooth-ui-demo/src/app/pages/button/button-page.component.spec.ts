import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonPageComponent } from './button-page.component';

const VARIANTS: readonly string[] = ['primary', 'secondary', 'tonal', 'outline', 'ghost', 'danger'];

describe('ButtonPageComponent', () => {
  let fixture: ComponentFixture<ButtonPageComponent>;
  let page: HTMLElement;

  const buttonsIn = (sectionId: string): HTMLButtonElement[] => Array.from(page.querySelectorAll(`section[aria-labelledby="${sectionId}"] button`));
  const byName = (name: string): HTMLButtonElement | undefined => Array.from(page.querySelectorAll('button')).find((button: HTMLButtonElement) => button.textContent?.trim() === name);

  beforeEach(async () => {
    fixture = TestBed.createComponent(ButtonPageComponent);
    await fixture.whenStable();
    page = fixture.nativeElement as HTMLElement;
  });

  it('has a main heading', () => {
    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Button');
  });

  it('shows each of the 6 variants at rest, disabled and loading', () => {
    const buttons: HTMLButtonElement[] = buttonsIn('buttons-variants');

    for (const variant of VARIANTS) {
      const ofVariant: HTMLButtonElement[] = buttons.filter((button: HTMLButtonElement) => button.classList.contains(`sui-button--${variant}`));

      expect(ofVariant).toHaveLength(3);
      expect(ofVariant.filter((button: HTMLButtonElement) => !button.disabled && button.getAttribute('aria-busy') === null)).toHaveLength(1);
      expect(ofVariant.filter((button: HTMLButtonElement) => button.disabled)).toHaveLength(1);
      expect(ofVariant.filter((button: HTMLButtonElement) => button.getAttribute('aria-busy') === 'true')).toHaveLength(1);
    }
  });

  it('shows the 3 sizes', () => {
    const sizes: (string | undefined)[] = buttonsIn('buttons-sizes').map((button: HTMLButtonElement) => ['sm', 'md', 'lg'].find((size: string) => button.classList.contains(`sui-button--${size}`)));

    expect(sizes).toEqual(['sm', 'md', 'lg']);
  });

  it('shows an icon before the text and another after it', () => {
    const [start, end]: HTMLButtonElement[] = buttonsIn('buttons-icons');
    const content = (button: HTMLButtonElement): Element[] => Array.from(button.querySelector('.sui-button__content')?.children ?? []);

    expect(content(start).map((child: Element) => child.localName)).toEqual(['sui-icon', 'span']);
    expect(content(end).map((child: Element) => child.localName)).toEqual(['span', 'sui-icon']);
  });

  it('shows the normal, pill and flat shapes', () => {
    const shapes: (string | undefined)[] = buttonsIn('buttons-shapes').map((button: HTMLButtonElement) =>
      ['normal', 'pill', 'flat'].find((shape: string) => button.classList.contains(`sui-button--${shape}`)),
    );

    expect(shapes).toEqual(['normal', 'pill', 'flat']);
  });

  it('shows a full-width button', () => {
    expect(page.querySelectorAll('section[aria-labelledby="buttons-full-width"] sui-button.sui-button--full-width')).toHaveLength(1);
  });

  it('counts a submit, ignores clicks while loading and finishes on demand', async () => {
    const input: HTMLInputElement | null = page.querySelector('form input');
    const count = (): string | undefined => page.querySelector('form output')?.textContent?.trim();
    const send: HTMLButtonElement | undefined = byName('Send');

    expect(input?.id && page.querySelector(`label[for="${input.id}"]`)).toBeTruthy();
    expect(send?.type).toBe('submit');
    expect(count()).toBe('Submissions: 0');

    // jsdom does not implement native form submission, so the test cancels it.
    page.querySelector('form')?.addEventListener('submit', (event: Event) => event.preventDefault());
    send?.click();
    await fixture.whenStable();
    expect(count()).toBe('Submissions: 1');
    expect(send?.getAttribute('aria-busy')).toBe('true');

    send?.click();
    await fixture.whenStable();
    expect(count()).toBe('Submissions: 1');

    byName('Finish')?.click();
    await fixture.whenStable();
    expect(send?.getAttribute('aria-busy')).toBeNull();
  });

  it('submits without navigating and ignores a submit while sending', async () => {
    const form: HTMLFormElement | null = page.querySelector('form');
    const count = (): string | undefined => form?.querySelector('output')?.textContent?.trim();
    const submit = (): boolean | undefined => form?.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(form?.getAttribute('method')).toBe('dialog');

    expect(submit()).toBe(true);
    await fixture.whenStable();
    expect(count()).toBe('Submissions: 1');
    expect(byName('Send')?.getAttribute('aria-busy')).toBe('true');

    submit();
    await fixture.whenStable();
    expect(count()).toBe('Submissions: 1');
  });
});

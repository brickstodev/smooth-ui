import { Component, signal, WritableSignal } from '@angular/core';
import { FieldTree, form, FormField } from '@angular/forms/signals';
import { SUI_BUTTON_SHAPE, SUI_BUTTON_SIZE, SUI_BUTTON_VARIANT, SuiButtonComponent } from '@brickstodev/smooth-ui';

interface NewsletterModel {
  email: string;
}

@Component({
  selector: 'app-button-page',
  imports: [SuiButtonComponent, FormField],
  templateUrl: './button-page.component.html',
  styleUrl: './button-page.component.scss',
})
export class ButtonPageComponent {
  private readonly _model: WritableSignal<NewsletterModel> = signal<NewsletterModel>({ email: '' });
  protected readonly variants: readonly SUI_BUTTON_VARIANT[] = ['primary', 'secondary', 'tonal', 'outline', 'ghost', 'danger'];
  protected readonly sizes: readonly SUI_BUTTON_SIZE[] = ['sm', 'md', 'lg'];
  protected readonly shapes: readonly SUI_BUTTON_SHAPE[] = ['normal', 'pill', 'flat'];
  protected readonly newsletter: FieldTree<NewsletterModel> = form(this._model);
  protected readonly submissions: WritableSignal<number> = signal<number>(0);
  protected readonly sending: WritableSignal<boolean> = signal<boolean>(false);

  // method="dialog" already stops navigation (no preventDefault, which throws on replayed events); two clicks replayed after hydration submit twice.
  protected onSubmit(): void {
    if (this.sending()) {
      return;
    }
    this.submissions.update((count: number) => count + 1);
    this.sending.set(true);
  }
}

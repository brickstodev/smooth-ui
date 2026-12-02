import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('renders the theme toggle', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('sui-theme-toggle')).not.toBeNull();
  });

  it('renders the routed page inside a single main landmark, with the theme toggle outside it', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('main')).toHaveLength(1);
    expect(element.querySelector('main router-outlet')).not.toBeNull();
    expect(element.querySelector('main sui-theme-toggle')).toBeNull();
  });
});

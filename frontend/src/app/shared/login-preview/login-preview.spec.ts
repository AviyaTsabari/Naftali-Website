import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginPreview } from './login-preview';

describe('LoginPreview', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LoginPreview],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('is hidden by default', () => {
    const fixture = TestBed.createComponent(LoginPreview);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('shows an editable username login form when open', () => {
    const fixture = TestBed.createComponent(LoginPreview);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const username = fixture.nativeElement.querySelector(
      'input[name="username"]',
    ) as HTMLInputElement;
    const password = fixture.nativeElement.querySelector(
      'input[name="password"]',
    ) as HTMLInputElement;
    const submit = fixture.nativeElement.querySelector('form button') as HTMLButtonElement;

    expect(fixture.nativeElement.textContent).toContain('כניסת מנהל');
    expect(username.disabled).toBeFalse();
    expect(password.disabled).toBeFalse();
    expect(username.type).toBe('text');
    expect(username.id).toBe('login-username');
    expect(password.id).toBe('login-password');
    expect(fixture.nativeElement.querySelector('label[for="login-username"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('label[for="login-password"]')).toBeTruthy();
    expect(submit.disabled).toBeFalse();
  });

  it('emits closed when the close button is clicked', () => {
    const fixture = TestBed.createComponent(LoginPreview);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    let closed = false;
    fixture.componentInstance.closed.subscribe(() => {
      closed = true;
    });

    fixture.nativeElement.querySelector('.close').click();
    expect(closed).toBeTrue();
  });
});

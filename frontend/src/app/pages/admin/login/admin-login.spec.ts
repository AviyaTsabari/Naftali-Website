import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminLogin } from './admin-login';

describe('AdminLogin', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AdminLogin],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the admin login form in Hebrew', () => {
    const fixture = TestBed.createComponent(AdminLogin);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('כניסת מנהל');
    expect(text).toContain('שם משתמש');
    expect(text).toContain('סיסמה');
  });
});

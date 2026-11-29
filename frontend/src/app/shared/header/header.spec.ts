import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../models/product';
import { Cart } from '../../services/cart';
import { Header } from './header';

const sample: Product = {
  id: 'prod-tamar',
  name: 'דגם תמר',
  category: 'mezuzahs',
  price: 100,
  currency: null,
  image: null,
  description: '',
  available: true,
};

describe('Header', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), Cart],
    }).compileComponents();
  });

  it('renders Hebrew navigation', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('בית');
    expect(text).toContain('שירה');
    expect(text).toContain('חנות');
    expect(text).toContain('יצירת קשר');
    expect(text).toContain('כניסה');
  });

  it('shows a zero cart count', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const count = fixture.nativeElement.querySelector('.cart-count');

    expect(count?.textContent?.trim()).toBe('0');
  });

  it('updates the cart count after a product is added', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();

    TestBed.inject(Cart).add(sample);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.cart-count')?.textContent?.trim()).toBe('1');
  });

  it('closes open dialogs when Escape is pressed', () => {
    const fixture = TestBed.createComponent(Header);
    const cart = TestBed.inject(Cart);
    fixture.detectChanges();

    cart.open();
    fixture.componentInstance.openLogin();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();

    fixture.componentInstance.onEscape();
    fixture.detectChanges();

    expect(cart.isOpen()).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens the cart preview', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.cart-button').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('העגלה ריקה');
    expect(fixture.nativeElement.textContent).toContain('התשלום יתאפשר בקרוב');
  });

  it('opens the admin login form', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.login-button').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('כניסת מנהל');
    const username = fixture.nativeElement.querySelector(
      'input[name="username"]',
    ) as HTMLInputElement;
    expect(username.disabled).toBeFalse();
    expect(username.type).toBe('text');
  });
});

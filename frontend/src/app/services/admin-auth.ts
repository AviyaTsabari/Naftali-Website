import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { API_URL } from '../core/api';

const TOKEN_KEY = 'naftali_admin_token';

interface TokenResponse {
  access_token: string;
  token_type: string;
}

interface AdminIdentity {
  username: string;
}

@Injectable({ providedIn: 'root' })
export class AdminAuth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenSignal = signal<string | null>(this.readToken());

  readonly token = this.tokenSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.tokenSignal());

  login(username: string, password: string): Observable<void> {
    return this.http
      .post<TokenResponse>(`${API_URL}/auth/login`, { username, password })
      .pipe(
        tap((response) => this.persistToken(response.access_token)),
        map(() => undefined),
        catchError((error) => {
          const detail = error?.error?.detail;
          if (typeof detail === 'string' && detail) {
            return throwError(() => new Error(this.toHebrewError(detail)));
          }
          return throwError(() => new Error('לא ניתן להתחבר כרגע'));
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    void this.router.navigateByUrl('/admin/login');
  }

  verifySession(): Observable<boolean> {
    const token = this.tokenSignal();
    if (!token) {
      return of(false);
    }
    return this.http.get<AdminIdentity>(`${API_URL}/auth/me`).pipe(
      map(() => true),
      catchError(() => {
        this.logout();
        return of(false);
      }),
    );
  }

  private persistToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.tokenSignal.set(token);
  }

  private readToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private toHebrewError(detail: string): string {
    if (detail.includes('Invalid username or password')) {
      return 'שם משתמש או סיסמה שגויים';
    }
    if (detail.includes('not configured')) {
      return 'כניסת מנהל אינה מוגדרת בשרת';
    }
    return 'לא ניתן להתחבר כרגע';
  }
}

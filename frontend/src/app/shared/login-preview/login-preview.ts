import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuth } from '../../services/admin-auth';

@Component({
  selector: 'app-login-preview',
  imports: [FormsModule],
  templateUrl: './login-preview.html',
  styleUrl: './login-preview.css',
})
export class LoginPreview {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);

  readonly open = input(false);
  readonly closed = output<void>();

  username = '';
  password = '';
  readonly error = signal('');
  readonly submitting = signal(false);

  constructor() {
    effect(() => {
      if (this.open()) {
        this.error.set('');
        this.submitting.set(false);
      }
    });
  }

  close(): void {
    this.closed.emit();
  }

  submit(): void {
    this.error.set('');
    if (!this.username.trim() || !this.password) {
      this.error.set('נא למלא שם משתמש וסיסמה');
      return;
    }

    this.submitting.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.submitting.set(false);
        this.username = '';
        this.password = '';
        this.closed.emit();
        void this.router.navigateByUrl('/admin');
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.error.set(err.message);
      },
    });
  }
}

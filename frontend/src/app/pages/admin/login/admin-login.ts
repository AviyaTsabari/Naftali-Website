import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuth } from '../../../services/admin-auth';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css',
})
export class AdminLogin {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);

  username = '';
  password = '';
  readonly error = signal('');
  readonly submitting = signal(false);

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
        void this.router.navigateByUrl('/admin');
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.error.set(err.message);
      },
    });
  }
}

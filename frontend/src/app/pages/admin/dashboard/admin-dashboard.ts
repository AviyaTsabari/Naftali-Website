import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../../../services/admin-api';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  private readonly api = inject(AdminApi);

  readonly productCount = signal(0);
  readonly poemCount = signal(0);
  readonly orderCount = signal(0);
  readonly error = signal('');

  ngOnInit(): void {
    this.api.listProducts().subscribe({
      next: (items) => this.productCount.set(items.length),
      error: (err: Error) => this.error.set(err.message),
    });
    this.api.listPoems().subscribe({
      next: (items) => this.poemCount.set(items.length),
      error: (err: Error) => this.error.set(err.message),
    });
    this.api.listOrders().subscribe({
      next: (items) => this.orderCount.set(items.length),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}

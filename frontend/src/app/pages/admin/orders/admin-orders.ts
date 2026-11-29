import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order, ORDER_STATUS_LABELS } from '../../../models/order';
import { AdminApi } from '../../../services/admin-api';

@Component({
  selector: 'app-admin-orders',
  imports: [RouterLink, DatePipe],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css',
})
export class AdminOrders implements OnInit {
  private readonly api = inject(AdminApi);

  readonly orders = signal<Order[]>([]);
  readonly error = signal('');
  readonly statusLabels = ORDER_STATUS_LABELS;

  ngOnInit(): void {
    this.api.listOrders().subscribe({
      next: (items) => this.orders.set(items),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}

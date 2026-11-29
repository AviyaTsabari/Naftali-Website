import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order, ORDER_STATUS_LABELS } from '../../../../models/order';
import { AdminApi } from '../../../../services/admin-api';

@Component({
  selector: 'app-admin-order-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './admin-order-detail.html',
  styleUrl: './admin-order-detail.css',
})
export class AdminOrderDetail implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly route = inject(ActivatedRoute);

  readonly order = signal<Order | null>(null);
  readonly error = signal('');
  readonly statusLabels = ORDER_STATUS_LABELS;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('ההזמנה לא נמצאה');
      return;
    }
    this.api.getOrder(id).subscribe({
      next: (order) => this.order.set(order),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}

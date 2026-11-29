import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product, ProductCategory, SHOP_CATEGORIES, categoryLabel } from '../../../models/product';
import { AdminApi, ProductInput } from '../../../services/admin-api';

const emptyForm = (): ProductInput => ({
  id: '',
  name: '',
  category: 'mezuzahs',
  price: 0,
  currency: null,
  image: '',
  description: '',
  available: true,
});

@Component({
  selector: 'app-admin-products',
  imports: [FormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css',
})
export class AdminProducts implements OnInit {
  private readonly api = inject(AdminApi);

  readonly categories = SHOP_CATEGORIES;
  readonly products = signal<Product[]>([]);
  readonly error = signal('');
  readonly message = signal('');
  readonly editingId = signal<string | null>(null);
  readonly showForm = signal(false);
  form: ProductInput = emptyForm();

  ngOnInit(): void {
    this.reload();
  }

  categoryLabel = categoryLabel;

  startCreate(): void {
    this.editingId.set(null);
    this.form = emptyForm();
    this.showForm.set(true);
    this.error.set('');
    this.message.set('');
  }

  startEdit(product: Product): void {
    this.editingId.set(product.id);
    this.form = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      currency: product.currency,
      image: product.image ?? '',
      description: product.description,
      available: product.available,
    };
    this.showForm.set(true);
    this.error.set('');
    this.message.set('');
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form = emptyForm();
  }

  save(): void {
    this.error.set('');
    this.message.set('');
    if (!this.form.name.trim()) {
      this.error.set('נא למלא שם מוצר');
      return;
    }
    if (this.form.price < 0) {
      this.error.set('המחיר אינו תקין');
      return;
    }

    const payload: ProductInput = {
      name: this.form.name.trim(),
      category: this.form.category as ProductCategory,
      price: Number(this.form.price),
      currency: this.form.currency || null,
      image: this.form.image?.trim() || null,
      description: this.form.description?.trim() || '',
      available: !!this.form.available,
    };

    const editingId = this.editingId();
    if (editingId) {
      this.api.updateProduct(editingId, payload).subscribe({
        next: () => {
          this.message.set('המוצר עודכן');
          this.cancelForm();
          this.reload();
        },
        error: (err: Error) => this.error.set(err.message),
      });
      return;
    }

    const id = this.form.id?.trim();
    if (id) {
      payload.id = id;
    }

    this.api.createProduct(payload).subscribe({
      next: () => {
        this.message.set('המוצר נוסף');
        this.cancelForm();
        this.reload();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  remove(product: Product): void {
    if (!confirm(`למחוק את המוצר "${product.name}"?`)) {
      return;
    }
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.message.set('המוצר נמחק');
        this.reload();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private reload(): void {
    this.api.listProducts().subscribe({
      next: (items) => this.products.set(items),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}

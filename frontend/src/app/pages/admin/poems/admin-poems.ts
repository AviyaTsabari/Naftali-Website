import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Poem } from '../../../models/poem';
import { AdminApi, PoemInput } from '../../../services/admin-api';

const emptyForm = (): PoemInput => ({
  id: '',
  date: '',
  title: '',
  body: '',
});

@Component({
  selector: 'app-admin-poems',
  imports: [FormsModule],
  templateUrl: './admin-poems.html',
  styleUrl: './admin-poems.css',
})
export class AdminPoems implements OnInit {
  private readonly api = inject(AdminApi);

  readonly poems = signal<Poem[]>([]);
  readonly error = signal('');
  readonly message = signal('');
  readonly editingId = signal<string | null>(null);
  readonly showForm = signal(false);
  form: PoemInput = emptyForm();

  ngOnInit(): void {
    this.reload();
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form = emptyForm();
    this.showForm.set(true);
    this.error.set('');
    this.message.set('');
  }

  startEdit(poem: Poem): void {
    this.editingId.set(poem.id);
    this.form = {
      id: poem.id,
      date: poem.date,
      title: poem.title,
      body: poem.body,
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
    if (!this.form.date.trim() || !this.form.body.trim()) {
      this.error.set('נא למלא תאריך וגוף שיר');
      return;
    }

    const payload: PoemInput = {
      date: this.form.date.trim(),
      title: this.form.title?.trim() || '',
      body: this.form.body.trim(),
    };

    const editingId = this.editingId();
    if (editingId) {
      this.api.updatePoem(editingId, payload).subscribe({
        next: () => {
          this.message.set('השיר עודכן');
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

    this.api.createPoem(payload).subscribe({
      next: () => {
        this.message.set('השיר נוסף');
        this.cancelForm();
        this.reload();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  remove(poem: Poem): void {
    const label = poem.title || poem.date;
    if (!confirm(`למחוק את השיר "${label}"?`)) {
      return;
    }
    this.api.deletePoem(poem.id).subscribe({
      next: () => {
        this.message.set('השיר נמחק');
        this.reload();
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }

  private reload(): void {
    this.api.listPoems().subscribe({
      next: (items) => this.poems.set(items),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}

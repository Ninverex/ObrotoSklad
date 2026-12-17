import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ProductService } from './product.service';
import { Product } from './product.model';

@Component({
  selector: 'app-products',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  template: `
    <header class="top">
      <h1>Produkty</h1>
      <div>
        <a routerLink="/orders">Zamówienia</a>
        <a routerLink="/customers">Klienci</a>
        <a routerLink="/warehouse">Magazyn</a>
        <a routerLink="/invoices">Faktury</a>
        <span>Rola: {{ auth.role() }}</span>
        <button class="secondary" (click)="auth.logout()">Wyloguj</button>
      </div>
    </header>

    @if (error()) {
      <div class="error">{{ error() }}</div>
    }

    <form class="add" [formGroup]="form" (ngSubmit)="add()">
      <input placeholder="SKU" formControlName="sku" />
      <input placeholder="Nazwa" formControlName="name" />
      <input placeholder="Opis" formControlName="description" />
      <input placeholder="Jednostka" formControlName="unit" />
      <input placeholder="Cena" type="number" step="0.01" formControlName="price" />
      <button type="submit" [disabled]="form.invalid">Dodaj</button>
    </form>

    <input
      class="search"
      placeholder="Szukaj po nazwie lub SKU..."
      [value]="query()"
      (input)="query.set($any($event.target).value)"
    />

    <table>
      <thead>
        <tr>
          <th>ID</th><th>SKU</th><th>Nazwa</th><th>Opis</th><th>Jedn.</th><th>Cena</th><th></th>
        </tr>
      </thead>
      <tbody>
        @for (p of filtered(); track p.id) {
          <tr>
            <td>{{ p.id }}</td>
            <td>{{ p.sku }}</td>
            <td>{{ p.name }}</td>
            <td>{{ p.description }}</td>
            <td>{{ p.unit }}</td>
            <td>{{ p.price | number: '1.2-2' }}</td>
            <td><button class="danger" (click)="remove(p.id)">Usuń</button></td>
          </tr>
        } @empty {
          <tr><td colspan="7">Brak produktów.</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    :host { display: block; max-width: 1000px; margin: 24px auto; padding: 0 16px; }
    .top { display: flex; justify-content: space-between; align-items: center; }
    .top span, .top a { margin-right: 12px; color: #6b7280; }
    .add { display: flex; gap: 8px; margin: 16px 0; flex-wrap: wrap; }
    .search { width: 100%; max-width: 320px; margin-bottom: 12px; }
    input { padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 6px; }
    button { padding: 8px 14px; border: none; border-radius: 6px; background: #2563eb; color: #fff; cursor: pointer; }
    button:disabled { background: #93c5fd; cursor: not-allowed; }
    button.secondary { background: #6b7280; }
    button.danger { background: #dc2626; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e5e7eb; }
    .error { padding: 10px; background: #fee2e2; color: #b91c1c; border-radius: 6px; margin: 12px 0; }
  `,
})
export class Products implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProductService);
  auth = inject(AuthService);

  products = signal<Product[]>([]);
  error = signal<string | null>(null);
  query = signal('');

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.products();
    return this.products().filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
    );
  });

  form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', Validators.maxLength(1000)],
    unit: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (data) => this.products.set(data),
      error: () => this.error.set('Nie udało się pobrać produktów.'),
    });
  }

  add(): void {
    if (this.form.invalid) return;
    this.error.set(null);

    this.service.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ sku: '', name: '', description: '', unit: '', price: 0 });
        this.load();
      },
      error: (err) =>
        this.error.set(err.error?.error ?? 'Nie udało się dodać produktu (sprawdź, czy SKU jest unikalne).'),
    });
  }

  remove(id: number): void {
  if (!confirm('Na pewno usunąć ten produkt?')) return;

  this.error.set(null);
  this.service.delete(id).subscribe({
    next: () => this.load(),
    error: (err) =>
      this.error.set(err.error?.error ?? 'Nie można usunąć produktu (może mieć powiązane zamówienia).'),
  });
}
}
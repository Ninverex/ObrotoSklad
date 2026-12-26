import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MoneyPipe, plural } from '../../shared/format';
import { OrderProgress } from '../../shared/order-progress';
import { CustomerService } from '../customers/customer.service';
import { ProductService } from '../products/product.service';
import { Customer } from '../customers/customer.model';
import { Product } from '../products/product.model';
import { OrderService } from './order.service';
import { Order, OrderStatus } from './order.model';

/** Filtry nad listą: tylko statusy, które backend faktycznie nadaje. */
const FILTERS: { status: OrderStatus | null; label: string }[] = [
  { status: null, label: 'Wszystkie' },
  { status: 'Draft', label: 'Szkice' },
  { status: 'StockReserved', label: 'Zarezerwowane' },
  { status: 'Fullfiled', label: 'Zrealizowane' },
  { status: 'Canceled', label: 'Anulowane' },
];

@Component({
  selector: 'app-orders',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, MoneyPipe, OrderProgress],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Zamówienia</h1>
          @if (!loading()) {
            <p>{{ summary() }}</p>
          }
        </div>
        @if (canCreate()) {
          <button
            type="button"
            class="btn"
            [class.btn-quiet]="formOpen()"
            [attr.aria-expanded]="formOpen()"
            (click)="formOpen.set(!formOpen())"
          >
            {{ formOpen() ? 'Zamknij formularz' : 'Nowe zamówienie' }}
          </button>
        }
      </header>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      @if (canCreate() && formOpen()) {
        <form class="panel" [formGroup]="form" (ngSubmit)="create()">
          <div class="panel-head"><h2>Nowe zamówienie</h2></div>
          <div class="panel-body">
            <label class="field client">
              Klient
              <select class="input" formControlName="customerId">
                <option [ngValue]="0" disabled>Wybierz klienta</option>
                @for (c of customers(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }}</option>
                }
              </select>
            </label>

            @for (line of lines.controls; track line) {
              <div class="line" [formGroup]="line">
                <label class="field product">
                  Produkt
                  <select class="input" formControlName="productId">
                    <option [ngValue]="0" disabled>Wybierz produkt</option>
                    @for (p of products(); track p.id) {
                      <option [ngValue]="p.id">{{ p.name }} ({{ p.price | money }} netto)</option>
                    }
                  </select>
                </label>
                <label class="field">
                  Ilość
                  <input class="input" type="number" min="1" formControlName="quantity" />
                </label>
                <span class="line-value">{{ lineValue(line.getRawValue()) | money }}</span>
                <button type="button" class="btn btn-quiet" (click)="removeLine($index)" [disabled]="lines.length === 1">
                  Usuń
                </button>
              </div>
            }

            <div class="foot">
              <button type="button" class="btn btn-quiet" (click)="addLine()">Dodaj pozycję</button>
              <span class="total">Razem netto <strong>{{ draftTotal() | money }}</strong></span>
              <button type="submit" class="btn" [disabled]="form.invalid">Utwórz zamówienie</button>
            </div>
          </div>
        </form>
      }

      @if (orders().length) {
        <div class="filters" role="group" aria-label="Filtr statusu zamówień">
          @for (f of filters(); track f.label) {
            <button type="button" class="chip" [attr.aria-pressed]="filter() === f.status" (click)="filter.set(f.status)">
              {{ f.label }}
              <span class="count">{{ f.count }}</span>
            </button>
          }
        </div>
      }

      <div class="panel table-wrap">
        <table class="data-table stacked">
          <thead>
            <tr>
              <th>Zamówienie</th>
              <th>Klient</th>
              <th>Pozycje</th>
              <th>Etap</th>
              <th class="num">Wartość netto</th>
              <th><span class="sr-only">Akcje</span></th>
            </tr>
          </thead>
          <tbody>
            @for (o of visible(); track o.id) {
              <tr>
                <td>
                  <a class="strong nowrap" [routerLink]="['/orders', o.id]">{{ o.orderNumber }}</a>
                  <span class="sub">{{ o.createdAt | date: 'dd.MM.yyyy, HH:mm' }}</span>
                </td>
                <td data-label="Klient">{{ o.customerName }}</td>
                <td data-label="Pozycje">
                  <div>
                    @for (i of o.items; track $index) {
                      <div>{{ i.quantity }} × {{ i.productName }}</div>
                    }
                  </div>
                </td>
                <td data-label="Etap"><app-order-progress [status]="o.status" /></td>
                <td class="num" data-label="Wartość netto">{{ o.totalValue | money }}</td>
                <td class="end">
                  <div class="row-actions">
                    @if (o.status === 'Draft' && canSell()) {
                      <button type="button" class="btn btn-sm" (click)="confirm(o.id)">Potwierdź</button>
                    }
                    @if (o.status === 'StockReserved' && canWarehouse()) {
                      <button type="button" class="btn btn-sm btn-go" (click)="fulfill(o.id)">Zrealizuj</button>
                    }
                    @if ((o.status === 'Draft' || o.status === 'StockReserved') && canSell()) {
                      <button type="button" class="btn btn-sm btn-danger" (click)="cancel(o.id)">Anuluj</button>
                    }
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="empty">
                  {{ loading() ? 'Ładowanie zamówień…' : filter() ? 'Brak zamówień o tym statusie.' : 'Nie ma jeszcze zamówień.' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .chip { display: inline-flex; align-items: center; gap: 8px; padding: 4px 6px 4px 14px; border: 1px solid var(--line); border-radius: 999px; background: var(--paper); font-weight: 500; cursor: pointer; }
    .chip:hover { border-color: var(--rack); }
    .chip[aria-pressed='true'] { border-color: var(--rack); background: var(--rack); color: #fff; }
    .count { min-width: 24px; padding: 0 6px; border-radius: 999px; background: var(--line-soft); color: var(--muted); font-size: 0.82rem; font-weight: 600; text-align: center; }
    .chip[aria-pressed='true'] .count { background: rgb(255 255 255 / 0.2); color: #fff; }
    .client { max-width: 420px; margin-bottom: 14px; }
    .line { display: grid; grid-template-columns: minmax(0, 1fr) 92px 130px auto; gap: 10px; align-items: end; margin-bottom: 10px; }
    .line-value { padding-bottom: 8px; text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 16px; }
    .total { margin-left: auto; color: var(--muted); }
    .total strong { margin-left: 6px; color: var(--ink); font: 700 1.55rem/1 var(--font-display); }
    .row-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }

    @media screen and (max-width: 860px) {
      .row-actions { justify-content: flex-start; padding-top: 6px; }
    }

    @media (max-width: 640px) {
      .line { grid-template-columns: 90px 1fr auto; }
      .product { grid-column: 1 / -1; }
    }
  `,
})
export class Orders implements OnInit {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private customerService = inject(CustomerService);
  private productService = inject(ProductService);
  auth = inject(AuthService);

  orders = signal<Order[]>([]);
  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);
  error = signal<string | null>(null);
  loading = signal(true);
  formOpen = signal(false);

  filter = signal<OrderStatus | null>(null);

  // Najnowsze u góry, opcjonalnie tylko wybrany status.
  visible = computed(() => {
    const status = this.filter();
    return this.orders()
      .filter((o) => !status || o.status === status)
      .sort((a, b) => b.id - a.id);
  });

  filters = computed(() =>
    FILTERS.map((f) => ({ ...f, count: this.orders().filter((o) => !f.status || o.status === f.status).length })),
  );

  summary = computed(() => {
    const all = this.orders();
    if (!all.length) return 'Tu pojawią się zamówienia klientów.';
    const toConfirm = all.filter((o) => o.status === 'Draft').length;
    const toShip = all.filter((o) => o.status === 'StockReserved').length;
    let text = plural(all.length, 'zamówienie', 'zamówienia', 'zamówień');
    if (toConfirm) text += `, do potwierdzenia: ${toConfirm}`;
    if (toShip) text += `, do realizacji: ${toShip}`;
    return text;
  });

  form = this.fb.nonNullable.group({
    customerId: [0, Validators.min(1)],
    items: this.fb.array([this.newLine()]),
  });

  get lines() {
    return this.form.controls.items;
  }

  private newLine() {
    return this.fb.nonNullable.group({
      productId: [0, Validators.min(1)],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  canSell(): boolean {
    const role = this.auth.role();
    return role === 'Handlowiec' || role === 'Admin';
  }

  canWarehouse(): boolean {
    const role = this.auth.role();
    return role === 'Magazynier' || role === 'Admin';
  }

  canCreate(): boolean {
    return this.canSell();
  }

  ngOnInit(): void {
    this.load();
    this.customerService.getAll().subscribe((data) => this.customers.set(data));
    this.productService.getAll().subscribe((data) => this.products.set(data));
  }

  load(): void {
    this.orderService.getAll().subscribe({
      next: (data) => {
        this.orders.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać zamówień.');
        this.loading.set(false);
      },
    });
  }

  lineValue(line: { productId: number; quantity: number }): number {
    const price = this.products().find((p) => p.id === line.productId)?.price ?? 0;
    return price * (line.quantity || 0);
  }

  draftTotal(): number {
    return this.lines.controls.reduce((sum, line) => sum + this.lineValue(line.getRawValue()), 0);
  }

  addLine(): void {
    this.lines.push(this.newLine());
  }

  removeLine(index: number): void {
    if (this.lines.length > 1) {
      this.lines.removeAt(index);
    }
  }

  create(): void {
    if (this.form.invalid) return;
    this.error.set(null);

    this.orderService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ customerId: 0 });
        this.lines.clear();
        this.lines.push(this.newLine());
        this.filter.set(null); // nowy szkic ma być od razu widoczny
        this.load();
      },
      error: (err) => this.error.set(err.error?.error ?? 'Nie udało się utworzyć zamówienia.'),
    });
  }

  confirm(id: number): void {
    this.runAction(this.orderService.confirm(id), 'Nie udało się potwierdzić zamówienia.');
  }

  fulfill(id: number): void {
    this.runAction(this.orderService.fulfill(id), 'Nie udało się zrealizować zamówienia.');
  }

  cancel(id: number): void {
    if (!confirm('Na pewno anulować to zamówienie?')) return;

    this.runAction(this.orderService.cancel(id), 'Nie udało się anulować zamówienia.');
  }

  private runAction(request: ReturnType<OrderService['confirm']>, fallback: string): void {
    this.error.set(null);
    request.subscribe({
      next: () => this.load(),
      error: (err) => {
        this.error.set(err.error?.error ?? fallback);
        this.load();
      },
    });
  }
}
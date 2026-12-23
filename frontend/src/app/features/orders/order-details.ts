import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { MoneyPipe } from '../../shared/format';
import { OrderProgress } from '../../shared/order-progress';
import { InvoiceService } from '../invoices/invoice.service';
import { OrderService } from './order.service';
import { Order } from './order.model';

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink, MoneyPipe, OrderProgress],
  template: `
    <div class="page narrow">
      <nav class="crumbs"><a routerLink="/orders">Zamówienia</a> / {{ order()?.orderNumber }}</nav>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      @if (order(); as o) {
        <header class="page-head">
          <div>
            <h1>{{ o.orderNumber }}</h1>
            <p>Klient: {{ o.customerName }}</p>
          </div>
          <div class="head-actions">
            @if (invoiceId(); as invoice) {
              <a class="btn btn-quiet" [routerLink]="['/invoices', invoice]">Zobacz fakturę</a>
            }
            @if (o.status === 'Draft' && canSell()) {
              <button type="button" class="btn" (click)="run(orderService.confirm(o.id), 'Nie udało się potwierdzić zamówienia.')">
                Potwierdź
              </button>
            }
            @if (o.status === 'StockReserved' && canWarehouse()) {
              <button type="button" class="btn btn-go" (click)="run(orderService.fulfill(o.id), 'Nie udało się zrealizować zamówienia.')">
                Zrealizuj
              </button>
            }
            @if ((o.status === 'Draft' || o.status === 'StockReserved') && canSell()) {
              <button type="button" class="btn btn-danger" (click)="cancel(o.id)">Anuluj</button>
            }
          </div>
        </header>

        <section class="panel">
          <div class="panel-body">
            @if (o.status === 'Canceled') {
              <p><span class="badge bad">Anulowane</span> Zamówienie nie będzie realizowane.</p>
            } @else {
              <app-order-progress
                [status]="o.status"
                [detailed]="true"
                [createdAt]="o.createdAt"
                [confirmedAt]="o.confirmedAt"
              />
            }
          </div>
        </section>

        <section class="panel table-wrap">
          <table class="data-table stacked">
            <thead>
              <tr>
                <th>Produkt</th>
                <th class="num">Ilość</th>
                <th class="num">Cena netto</th>
                <th class="num">Wartość netto</th>
              </tr>
            </thead>
            <tbody>
              @for (i of o.items; track $index) {
                <tr>
                  <td>{{ i.productName }}</td>
                  <td class="num" data-label="Ilość">{{ i.quantity }}</td>
                  <td class="num" data-label="Cena netto">{{ i.unitPrice | money }}</td>
                  <td class="num" data-label="Wartość netto">{{ i.lineTotal | money }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3">Razem netto</td>
                <td class="num">{{ o.totalValue | money }}</td>
              </tr>
            </tfoot>
          </table>
        </section>
      } @else if (!error()) {
        <p>Ładowanie…</p>
      }
    </div>
  `,
})
export class OrderDetail implements OnInit {
  orderService = inject(OrderService);
  private invoiceService = inject(InvoiceService);
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);

  order = signal<Order | null>(null);
  invoiceId = signal<number | null>(null);
  error = signal<string | null>(null);

  canSell(): boolean {
    const role = this.auth.role();
    return role === 'Handlowiec' || role === 'Admin';
  }

  canWarehouse(): boolean {
    const role = this.auth.role();
    return role === 'Magazynier' || role === 'Admin';
  }

  ngOnInit(): void {
    this.load();
  }

  cancel(id: number): void {
    if (!confirm('Na pewno anulować to zamówienie?')) return;

    this.run(this.orderService.cancel(id), 'Nie udało się anulować zamówienia.');
  }

  run(request: Observable<Order>, fallback: string): void {
    this.error.set(null);
    request.subscribe({
      next: (data) => this.show(data),
      error: (err) => {
        this.error.set(err.error?.error ?? fallback);
        this.load();
      },
    });
  }

  private load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orderService.getById(id).subscribe({
      next: (data) => this.show(data),
      error: () => this.error.set('Nie znaleziono zamówienia.'),
    });
  }

  private show(order: Order): void {
    this.order.set(order);

    // Faktura powstaje przy realizacji; API zamówienia nie zwraca jej id.
    if (order.status === 'Fullfiled' || order.status === 'Invoiced') {
      this.invoiceService.getAll().subscribe((invoices) => {
        this.invoiceId.set(invoices.find((i) => i.orderId === order.id)?.id ?? null);
      });
    }
  }
}

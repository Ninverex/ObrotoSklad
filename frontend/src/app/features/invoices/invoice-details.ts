import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { MoneyPipe } from '../../shared/format';
import { invoiceStatus } from '../../shared/status';
import { Customer } from '../customers/customer.model';
import { CustomerService } from '../customers/customer.service';
import { OrderService } from '../orders/order.service';
import { Invoice } from './invoice.model';
import { InvoiceService } from './invoice.service';

@Component({
  selector: 'app-invoice-detail',
  imports: [RouterLink, DatePipe, MoneyPipe],
  template: `
    <div class="page narrow">
      <div class="toolbar no-print">
        <nav class="crumbs"><a routerLink="/invoices">Faktury</a> / {{ invoice()?.invoiceNumber }}</nav>
        @if (invoice()) {
          <button type="button" class="btn" (click)="print()">Drukuj lub zapisz PDF</button>
        }
      </div>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      @if (invoice(); as f) {
        <article class="sheet">
          <header>
            <div>
              <h1>Faktura</h1>
              <p class="number">{{ f.invoiceNumber }}</p>
            </div>
            <span class="badge" [class]="status().tone">{{ status().label }}</span>
          </header>

          <div class="meta">
            <section>
              <h2>Nabywca</h2>
              <p class="strong">{{ f.customerName }}</p>
              @if (buyer(); as b) {
                <p>{{ b.address }}</p>
                <p>NIP {{ b.nip }}</p>
              }
            </section>
            <dl>
              <dt>Data wystawienia</dt>
              <dd>{{ f.issueDate | date: 'dd.MM.yyyy' }}</dd>
              <dt>Termin płatności</dt>
              <dd>{{ f.dueDate | date: 'dd.MM.yyyy' }}</dd>
              <dt>Zamówienie</dt>
              <dd><a [routerLink]="['/orders', f.orderId]">{{ f.orderNumber }}</a></dd>
            </dl>
          </div>

          <div class="table-wrap">
            <table class="data-table stacked">
              <thead>
                <tr>
                  <th>Lp.</th>
                  <th>Nazwa towaru</th>
                  <th class="num">Ilość</th>
                  <th class="num">Cena netto</th>
                  <th class="num">Wartość netto</th>
                  <th class="num">VAT</th>
                  <th class="num">Wartość brutto</th>
                </tr>
              </thead>
              <tbody>
                @for (i of f.items; track $index) {
                  <tr>
                    <td class="lp">{{ $index + 1 }}</td>
                    <td class="product">{{ i.productName }}</td>
                    <td data-label="Ilość" class="num">{{ i.quantity }}</td>
                    <td data-label="Cena netto" class="num">{{ i.unitPrice | money }}</td>
                    <td data-label="Wartość netto" class="num">{{ i.netAmount | money }}</td>
                    <td data-label="VAT" class="num">{{ i.vatRate }}%</td>
                    <td data-label="Wartość brutto" class="num">{{ i.grossAmount | money }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <dl class="totals">
            <div>
              <dt>Razem netto</dt>
              <dd>{{ f.totalNet | money }}</dd>
            </div>
            <div>
              <dt>{{ vatLabel() }}</dt>
              <dd>{{ f.totalVat | money }}</dd>
            </div>
            <div class="due">
              <dt>{{ f.status === 'Paid' || f.status === 'Cancelled' ? 'Razem brutto' : 'Do zapłaty' }}</dt>
              <dd>{{ f.totalGross | money }}</dd>
            </div>
          </dl>
        </article>
      } @else if (!error()) {
        <p>Ładowanie…</p>
      }
    </div>
  `,
  styles: `
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
    .toolbar .crumbs { margin: 0; }
    .sheet { padding: clamp(18px, 5vw, 52px); border-top: 8px solid var(--rack); background: var(--paper); box-shadow: 0 1px 2px rgb(23 33 47 / 0.14), 0 16px 36px rgb(23 33 47 / 0.1); print-color-adjust: exact; }
    header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
    h1 { font-size: 3rem; line-height: 1; }
    .number { margin-top: 4px; font: 600 1.3rem/1.2 var(--font-display); overflow-wrap: anywhere; }
    .meta { display: grid; grid-template-columns: 1fr auto; gap: 22px 40px; margin: 30px 0 26px; }
    h2 { margin-bottom: 4px; color: var(--muted); font: 500 0.87rem var(--font-body); }
    dl { display: grid; grid-template-columns: auto auto; align-content: start; gap: 5px 22px; }
    dt { color: var(--muted); }
    dd { text-align: right; font-variant-numeric: tabular-nums; }
    .data-table th { border-bottom: 2px solid var(--ink); }
    .totals { display: flex; flex-direction: column; gap: 5px; width: min(340px, 100%); margin: 20px 0 0 auto; }
    .totals div { display: flex; align-items: baseline; justify-content: space-between; gap: 24px; }
    .totals .due { margin-top: 6px; padding-top: 10px; border-top: 2px solid var(--ink); }
    .due dt { color: var(--ink); font-weight: 600; }
    .due dd { font: 700 2rem/1 var(--font-display); }

    @media print, screen and (min-width: 641px) {
      .data-table th, .data-table td { padding: 9px 8px; }
      .data-table th:first-child, .data-table td:first-child { width: 1%; padding-left: 0; }
      .data-table th:last-child, .data-table td:last-child { padding-right: 0; }
    }

    @media screen and (max-width: 640px) {
      .meta { grid-template-columns: 1fr; }
      .meta dl { justify-content: start; }
      .data-table.stacked tr { padding: 10px 0; }
      .lp { display: none; }
      .product { font-weight: 600; }
    }

    @media print {
      .page { max-width: none; padding: 0; }
      .sheet { padding: 14px 0 0; box-shadow: none; font-size: 13px; }
      .badge { display: none; }
      .data-table th { font-size: 11px; white-space: normal; }
      .data-table th, .data-table td { padding: 7px 5px; }
    }
  `,
})
export class InvoiceDetail implements OnInit {
  private invoiceService = inject(InvoiceService);
  private orderService = inject(OrderService);
  private customerService = inject(CustomerService);
  private route = inject(ActivatedRoute);
  private title = inject(Title);

  invoice = signal<Invoice | null>(null);
  buyer = signal<Customer | null>(null);
  error = signal<string | null>(null);

  status = computed(() => invoiceStatus(this.invoice()?.status ?? ''));

  vatLabel = computed(() => {
    const rates = [...new Set(this.invoice()?.items.map((i) => i.vatRate))];
    return rates.length === 1 ? `VAT ${rates[0]}%` : 'VAT';
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.invoiceService.getById(id).subscribe({
      next: (invoice) => {
        this.invoice.set(invoice);
        // Przeglądarka proponuje tytuł karty jako nazwę pliku PDF.
        this.title.setTitle(`${invoice.invoiceNumber} | ObrotoSkład`);
        this.loadBuyer(invoice.orderId);
      },
      error: () => this.error.set('Nie znaleziono faktury.'),
    });
  }

  print(): void {
    window.print();
  }

  /** Faktura z API ma tylko nazwę nabywcy, więc adres i NIP bierzemy z klienta zamówienia. */
  private loadBuyer(orderId: number): void {
    this.orderService
      .getById(orderId)
      .pipe(switchMap((order) => this.customerService.getById(order.customerId)))
      .subscribe({
        next: (customer) => this.buyer.set(customer),
        error: () => this.buyer.set(null),
      });
  }
}

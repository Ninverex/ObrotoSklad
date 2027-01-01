import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { DatePipe, formatDate } from '@angular/common';
import { RouterLink } from '@angular/router';
import { downloadCsv } from '../../shared/csv';
import { MoneyPipe, plural } from '../../shared/format';
import { invoiceStatus } from '../../shared/status';
import { Invoice } from './invoice.model';
import { InvoiceService } from './invoice.service';

@Component({
  selector: 'app-invoices',
  imports: [RouterLink, DatePipe, MoneyPipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Faktury</h1>
          @if (invoices().length) {
            <p>{{ countText() }}, razem {{ totalGross() | money }} brutto</p>
          } @else {
            <p>Sprzedaż udokumentowana fakturami.</p>
          }
        </div>
        <div class="head-actions">
          <input
            class="input search"
            type="search"
            aria-label="Szukaj faktury"
            placeholder="Numer, nabywca lub zamówienie"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
          />
          <button type="button" class="btn btn-quiet" [disabled]="!filtered().length" (click)="exportCsv()">
            Pobierz CSV
          </button>
        </div>
      </header>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      <div class="panel table-wrap">
        <table class="data-table stacked">
          <thead>
            <tr>
              <th>Faktura</th>
              <th>Nabywca</th>
              <th>Wystawiona</th>
              <th class="num">Kwota brutto</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (f of filtered(); track f.id) {
              <tr>
                <td>
                  <a class="strong nowrap" [routerLink]="['/invoices', f.id]">{{ f.invoiceNumber }}</a>
                  <a class="sub nowrap" [routerLink]="['/orders', f.orderId]">{{ f.orderNumber }}</a>
                </td>
                <td data-label="Nabywca">{{ f.customerName }}</td>
                <td class="nowrap" data-label="Wystawiona">
                  <div>
                    {{ f.issueDate | date: 'dd.MM.yyyy' }}
                    <span class="sub">płatność do {{ f.dueDate | date: 'dd.MM.yyyy' }}</span>
                  </div>
                </td>
                <td class="num" data-label="Kwota brutto">
                  <div>
                    <span class="strong">{{ f.totalGross | money }}</span>
                    <span class="sub">netto {{ f.totalNet | money }}</span>
                  </div>
                </td>
                <td data-label="Status"><span class="badge" [class]="status(f.status).tone">{{ status(f.status).label }}</span></td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty">
                  @if (loading()) {
                    Ładowanie faktur…
                  } @else if (error()) {
                    Lista faktur jest teraz niedostępna.
                  } @else if (query()) {
                    Żadna faktura nie pasuje do „{{ query() }}”.
                  } @else {
                    Nie ma jeszcze faktur. Faktura powstaje sama, gdy magazyn zrealizuje zamówienie.
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .head-actions { max-width: 100%; }
    .search { width: 320px; max-width: 100%; }
  `,
})
export class Invoices implements OnInit {
  private service = inject(InvoiceService);

  invoices = signal<Invoice[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  query = signal('');
  status = invoiceStatus;

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const sorted = [...this.invoices()].sort((a, b) => b.id - a.id);
    if (!q) return sorted;
    return sorted.filter((f) =>
      [f.invoiceNumber, f.customerName, f.orderNumber].some((value) => value.toLowerCase().includes(q)),
    );
  });

  countText = computed(() => plural(this.invoices().length, 'faktura', 'faktury', 'faktur'));

  totalGross = computed(() =>
    this.invoices()
      .filter((f) => f.status !== 'Cancelled')
      .reduce((sum, f) => sum + f.totalGross, 0),
  );

  /** Zapisuje to, co widać na liście (z uwzględnieniem wyszukiwania). */
  exportCsv(): void {
    downloadCsv(`faktury-${formatDate(new Date(), 'yyyy-MM-dd', 'en-US')}.csv`, [
      ['Numer faktury', 'Zamówienie', 'Nabywca', 'Data wystawienia', 'Termin płatności', 'Netto', 'VAT', 'Brutto', 'Status'],
      ...this.filtered().map((f) => [
        f.invoiceNumber,
        f.orderNumber,
        f.customerName,
        f.issueDate,
        f.dueDate,
        f.totalNet,
        f.totalVat,
        f.totalGross,
        this.status(f.status).label,
      ]),
    ]);
  }

  ngOnInit(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.invoices.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać faktur.');
        this.loading.set(false);
      },
    });
  }
}

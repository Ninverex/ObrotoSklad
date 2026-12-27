import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { plural } from '../../shared/format';
import { movementType } from '../../shared/status';
import { StockService } from './stock.service';
import { StockItem, StockMovement } from './stock.model';

/** Poniżej tylu dostępnych sztuk produkt liczy się jako do uzupełnienia. */
const LOW_STOCK = 10;

@Component({
  selector: 'app-warehouse',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Magazyn</h1>
          @if (!loading()) {
            <p>{{ summary() }}</p>
          }
        </div>
      </header>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      <div class="panel table-wrap">
        <table class="data-table stacked">
          <thead>
            <tr>
              <th>Produkt</th>
              <th class="num">Na stanie</th>
              <th class="num"><i class="key reserved"></i>Zarezerwowane</th>
              <th class="num"><i class="key"></i>Dostępne</th>
              <th>Przyjęcie towaru</th>
              <th><span class="sr-only">Historia</span></th>
            </tr>
          </thead>
          <tbody>
            @for (s of items(); track s.productId) {
              <tr [class.selected]="selected()?.productId === s.productId">
                <td>
                  <span class="strong">{{ s.productName }}</span>
                  <span class="sub">{{ s.productSku }}</span>
                  @if (stockLevel(s); as level) {
                    <span class="badge level" [class]="level.tone">{{ level.label }}</span>
                  }
                </td>
                <td class="num" data-label="Na stanie">{{ s.quantityOnHand }}</td>
                <td class="num" data-label="Zarezerwowane" [class.has-reserved]="s.quantityReserved > 0">{{ s.quantityReserved }}</td>
                <td class="num" data-label="Dostępne">
                  <div>
                    <span class="available">{{ s.quantityAvailable }}</span>
                    <span class="bar" [class.none]="s.quantityOnHand <= 0" aria-hidden="true">
                      <i [style.width.%]="availableShare(s)"></i>
                    </span>
                  </div>
                </td>
                <td>
                  <div class="receive">
                    <input
                      #qty
                      class="input"
                      type="number"
                      min="1"
                      placeholder="Ilość"
                      [attr.aria-label]="'Ilość do przyjęcia: ' + s.productName"
                      (keyup.enter)="receive(s.productId, +qty.value); qty.value = ''"
                    />
                    <button type="button" class="btn btn-sm" (click)="receive(s.productId, +qty.value); qty.value = ''">
                      Przyjmij
                    </button>
                  </div>
                </td>
                <td class="end">
                  <button type="button" class="btn btn-sm btn-quiet" (click)="showHistory(s)">Historia</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="empty">
                  {{ loading() ? 'Ładowanie stanów…' : 'Magazyn jest pusty. Nowy produkt pojawia się tu ze stanem 0.' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (selected(); as product) {
        <section class="panel">
          <div class="panel-head">
            <h2>Historia ruchów: {{ product.productName }}</h2>
            <button type="button" class="btn btn-sm btn-quiet" (click)="selected.set(null)">Zamknij</button>
          </div>
          <div class="table-wrap">
            <table class="data-table stacked">
              <thead>
                <tr><th>Data</th><th>Rodzaj</th><th class="num">Ilość</th><th>Zamówienie</th></tr>
              </thead>
              <tbody>
                @for (m of history(); track m.id) {
                  <tr>
                    <td class="nowrap">{{ m.createdAt | date: 'dd.MM.yyyy, HH:mm' }}</td>
                    <td data-label="Rodzaj"><span class="badge" [class]="movement(m.type).tone">{{ movement(m.type).label }}</span></td>
                    <td class="num" data-label="Ilość">{{ movement(m.type).sign }}{{ m.quantity }}</td>
                    <td>
                      @if (m.orderId) {
                        <a [routerLink]="['/orders', m.orderId]">Pokaż zamówienie</a>
                      } @else {
                        <span class="sub">bez zamówienia</span>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="empty">Ten produkt nie ma jeszcze ruchów magazynowych.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>
  `,
  styles: `
    .key { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 1px; background: var(--rack); }
    .key.reserved { background: var(--beam); }
    .has-reserved { color: var(--warn); font-weight: 600; }
    .level { margin-top: 5px; }
    .available { font: 700 1.25rem/1.1 var(--font-display); }
    .bar { display: block; width: 92px; height: 5px; margin: 4px 0 0 auto; background: var(--beam); }
    .bar.none { background: var(--line); }
    .bar i { display: block; height: 100%; background: var(--rack); }
    .receive { display: flex; gap: 6px; }
    .receive .input { width: 76px; min-height: 31px; }
    .data-table tbody tr.selected { background: var(--info-bg); }

    @media screen and (max-width: 860px) {
      .receive { padding: 6px 0; }
      .receive .input { width: 110px; min-height: 38px; }
      .receive .btn { min-height: 38px; }
    }
  `,
})
export class Warehouse implements OnInit {
  private service = inject(StockService);
  auth = inject(AuthService);

  items = signal<StockItem[]>([]);
  history = signal<StockMovement[]>([]);
  selected = signal<StockItem | null>(null);
  error = signal<string | null>(null);
  loading = signal(true);
  movement = movementType;

  summary = computed(() => {
    const all = this.items();
    const reserved = all.filter((s) => s.quantityReserved > 0).length;
    const low = all.filter((s) => this.stockLevel(s)).length;
    let text = plural(all.length, 'pozycja', 'pozycje', 'pozycji');
    if (reserved) text += `, z rezerwacją: ${reserved}`;
    if (low) text += `, do uzupełnienia: ${low}`;
    return text;
  });

  stockLevel(item: StockItem): { label: string; tone: 'warn' | 'bad' } | null {
    if (item.quantityAvailable <= 0) return { label: 'Brak dostępnych', tone: 'bad' };
    return item.quantityAvailable < LOW_STOCK ? { label: 'Kończy się', tone: 'warn' } : null;
  }

  availableShare(item: StockItem): number {
    return item.quantityOnHand > 0 ? (Math.max(item.quantityAvailable, 0) / item.quantityOnHand) * 100 : 0;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.items.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać stanów magazynowych.');
        this.loading.set(false);
      },
    });
  }

  receive(productId: number, quantity: number): void {
    if (!quantity || quantity <= 0) {
      this.error.set('Podaj ilość większą od zera.');
      return;
    }
    this.error.set(null);

    this.service.receive({ productId, quantity }).subscribe({
      next: () => {
        this.load();
        if (this.selected()?.productId === productId) {
          this.loadHistory(productId);
        }
      },
      error: (err) => this.error.set(err.error?.error ?? 'Nie udało się przyjąć towaru.'),
    });
  }

  showHistory(item: StockItem): void {
    this.selected.set(item);
    this.loadHistory(item.productId);
  }

  private loadHistory(productId: number): void {
    this.service.getHistory(productId).subscribe({
      next: (data) => this.history.set(data),
      error: () => this.error.set('Nie udało się pobrać historii.'),
    });
  }
}
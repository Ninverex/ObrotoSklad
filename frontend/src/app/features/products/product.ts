import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { MoneyPipe, plural } from '../../shared/format';
import { ProductService } from './product.service';
import { Product } from './product.model';

@Component({
  selector: 'app-products',
  imports: [ReactiveFormsModule, MoneyPipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Produkty</h1>
          @if (!loading()) {
            <p>{{ countText() }}</p>
          }
        </div>
        <button
          type="button"
          class="btn"
          [class.btn-quiet]="formOpen()"
          [attr.aria-expanded]="formOpen()"
          (click)="formOpen.set(!formOpen())"
        >
          {{ formOpen() ? 'Zamknij formularz' : 'Dodaj produkt' }}
        </button>
      </header>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      @if (formOpen()) {
        <form class="panel" [formGroup]="form" (ngSubmit)="add()">
          <div class="panel-head"><h2>Nowy produkt</h2></div>
          <div class="panel-body">
            <div class="form-grid">
              <label class="field">SKU <input class="input" formControlName="sku" /></label>
              <label class="field">Nazwa <input class="input" formControlName="name" /></label>
              <label class="field wide">Opis <input class="input" formControlName="description" /></label>
              <label class="field">Jednostka <input class="input" formControlName="unit" maxlength="20" placeholder="np. szt." /></label>
              <label class="field">
                Cena netto (zł)
                <input class="input" type="number" min="0.01" step="0.01" formControlName="price" />
              </label>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn" [disabled]="form.invalid">Dodaj produkt</button>
            </div>
          </div>
        </form>
      }

      <section class="panel">
        <div class="panel-head">
          <input
            class="input search"
            type="search"
            aria-label="Szukaj produktu"
            placeholder="Szukaj po nazwie lub SKU"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
          />
        </div>
        <div class="table-wrap">
          <table class="data-table stacked">
            <thead>
              <tr>
                <th>Produkt</th>
                <th>SKU</th>
                <th>Jednostka</th>
                <th class="num">Cena netto</th>
                <th><span class="sr-only">Akcje</span></th>
              </tr>
            </thead>
            <tbody>
              @for (p of filtered(); track p.id) {
                <tr>
                  <td>
                    <span class="strong">{{ p.name }}</span>
                    <span class="sub">{{ p.description }}</span>
                  </td>
                  <td class="nowrap" data-label="SKU">{{ p.sku }}</td>
                  <td data-label="Jednostka">{{ p.unit }}</td>
                  <td class="num" data-label="Cena netto">{{ p.price | money }}</td>
                  <td class="end">
                    <button type="button" class="btn btn-sm btn-danger" (click)="remove(p.id)">Usuń</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty">
                    @if (loading()) {
                      Ładowanie produktów…
                    } @else if (query()) {
                      Żaden produkt nie pasuje do „{{ query() }}”.
                    } @else {
                      Nie ma jeszcze produktów. Dodaj pierwszy przyciskiem u góry.
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: `
    .search { max-width: 320px; }
  `,
})
export class Products implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProductService);
  auth = inject(AuthService);

  products = signal<Product[]>([]);
  error = signal<string | null>(null);
  query = signal('');
  loading = signal(true);
  formOpen = signal(false);

  countText = computed(() => plural(this.products().length, 'produkt', 'produkty', 'produktów') + ' w katalogu');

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
    unit: ['', [Validators.required, Validators.maxLength(20)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać produktów.');
        this.loading.set(false);
      },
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
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { InitialsPipe } from '../../shared/format';
import { CustomerService } from './customer.service';
import { Customer } from './customer.model';

@Component({
  selector: 'app-customers',
  imports: [ReactiveFormsModule, InitialsPipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Klienci</h1>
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
          {{ formOpen() ? 'Zamknij formularz' : 'Dodaj klienta' }}
        </button>
      </header>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      @if (formOpen()) {
        <form class="panel" [formGroup]="form" (ngSubmit)="add()">
          <div class="panel-head"><h2>Nowy klient</h2></div>
          <div class="panel-body">
            <div class="form-grid">
              <label class="field">Nazwa <input class="input" formControlName="name" /></label>
              <label class="field">
                NIP (10 cyfr)
                <input class="input" formControlName="nip" maxlength="10" inputmode="numeric" />
                @if (form.controls.nip.touched && form.controls.nip.invalid) {
                  <span class="field-error">NIP to dokładnie 10 cyfr, bez kresek.</span>
                }
              </label>
              <label class="field wide">Adres <input class="input" formControlName="address" /></label>
              <label class="field">Email <input class="input" type="email" formControlName="mail" /></label>
              <label class="field">Telefon <input class="input" type="tel" formControlName="phoneNumber" /></label>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn" [disabled]="form.invalid">Dodaj klienta</button>
            </div>
          </div>
        </form>
      }

      <div class="panel table-wrap">
        <table class="data-table stacked">
          <thead>
            <tr>
              <th>Nazwa</th>
              <th>NIP</th>
              <th>Email</th>
              <th>Telefon</th>
              <th><span class="sr-only">Akcje</span></th>
            </tr>
          </thead>
          <tbody>
            @for (c of customers(); track c.id) {
              <tr>
                <td>
                  <div class="who">
                    <span class="avatar" aria-hidden="true">{{ c.name | initials }}</span>
                    <div>
                      <span class="strong">{{ c.name }}</span>
                      <span class="sub">{{ c.address }}</span>
                    </div>
                  </div>
                </td>
                <td class="nowrap" data-label="NIP">{{ c.nip }}</td>
                <td data-label="Email"><a [href]="'mailto:' + c.mail">{{ c.mail }}</a></td>
                <td class="nowrap" data-label="Telefon">{{ c.phoneNumber }}</td>
                <td class="end">
                  <button type="button" class="btn btn-sm btn-danger" (click)="remove(c.id)">Usuń</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty">
                  {{ loading() ? 'Ładowanie klientów…' : 'Nie ma jeszcze klientów. Dodaj pierwszego przyciskiem u góry.' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class Customers implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(CustomerService);
  auth = inject(AuthService);

  customers = signal<Customer[]>([]);
  error = signal<string | null>(null);
  loading = signal(true);
  formOpen = signal(false);

  countText = computed(() => `Klientów w bazie: ${this.customers().length}`);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    nip: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    address: ['', Validators.required],
    mail: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.customers.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać klientów.');
        this.loading.set(false);
      },
    });
  }

  add(): void {
    if (this.form.invalid) return;
    this.error.set(null);

    this.service.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.load();
      },
      error: (err) =>
        this.error.set(err.error?.error ?? 'Nie udało się dodać klienta (sprawdź poprawność danych).'),
    });
  }

  remove(id: number): void {
    if (!confirm('Na pewno usunąć tego klienta?')) return;

    this.error.set(null);
    this.service.delete(id).subscribe({
      next: () => this.load(),
      error: (err) =>
        this.error.set(err.error?.error ?? 'Nie można usunąć klienta (może mieć powiązane zamówienia).'),
    });
  }
}
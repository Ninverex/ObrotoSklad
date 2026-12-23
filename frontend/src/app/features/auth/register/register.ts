import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthLayout } from '../../../shared/auth-layout';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout],
  template: `
    <app-auth-layout>
      <form class="auth-form" [formGroup]="form" (ngSubmit)="submit()">
        <h1>Załóż konto</h1>

        <div class="two">
          <label class="field">
            Imię
            <input class="input" type="text" formControlName="firstName" autocomplete="given-name" />
          </label>
          <label class="field">
            Nazwisko
            <input class="input" type="text" formControlName="lastName" autocomplete="family-name" />
          </label>
        </div>
        @if (form.controls.firstName.touched && form.controls.firstName.invalid) {
          <span class="field-error">Imię jest wymagane.</span>
        }
        @if (form.controls.lastName.touched && form.controls.lastName.invalid) {
          <span class="field-error">Nazwisko jest wymagane.</span>
        }

        <label class="field">
          Email
          <input class="input" type="email" formControlName="email" autocomplete="username" />
        </label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <span class="field-error">Podaj poprawny adres email.</span>
        }

        <label class="field">
          Hasło
          <input class="input" type="password" formControlName="password" autocomplete="new-password" />
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <span class="field-error">Hasło: min. 8 znaków, wielka litera i cyfra.</span>
        }

        @if (error()) {
          <div class="alert" role="alert">{{ error() }}</div>
        }

        <button class="btn" type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Rejestracja…' : 'Zarejestruj się' }}
        </button>

        <p>Masz już konto? <a routerLink="/login">Zaloguj się</a></p>
      </form>
    </app-auth-layout>
  `,
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)],
    ],
  });

  submit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/orders']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error ?? 'Nie udało się założyć konta.');
      },
    });
  }
}
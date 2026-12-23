import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthLayout } from '../../../shared/auth-layout';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout],
  template: `
    <app-auth-layout>
      <form class="auth-form" [formGroup]="form" (ngSubmit)="submit()">
        <h1>Zaloguj się</h1>

        <label class="field">
          Email
          <input class="input" type="email" formControlName="email" autocomplete="username" />
        </label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <span class="field-error">Podaj poprawny adres email.</span>
        }

        <label class="field">
          Hasło
          <input class="input" type="password" formControlName="password" autocomplete="current-password" />
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <span class="field-error">Hasło jest wymagane.</span>
        }

        @if (error()) {
          <div class="alert" role="alert">{{ error() }}</div>
        }

        <button class="btn" type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Logowanie…' : 'Zaloguj się' }}
        </button>

        <p>Nie masz konta? <a routerLink="/register">Zarejestruj się</a></p>
      </form>
    </app-auth-layout>
  `,
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/orders']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err.status === 401 ? 'Nieprawidłowy email lub hasło.' : 'Nie udało się połączyć z serwerem.'
        );
      },
    });
  }
}
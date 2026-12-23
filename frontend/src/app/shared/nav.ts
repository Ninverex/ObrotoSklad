import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { roleLabel } from './status';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="brand" routerLink="/orders">
      <img src="favicon.svg" alt="" width="30" height="30" />
      ObrotoSkład
    </a>

    <nav aria-label="Menu główne">
      <a routerLink="/orders" routerLinkActive="active">Zamówienia</a>
      <a routerLink="/invoices" routerLinkActive="active">Faktury</a>
      <a routerLink="/warehouse" routerLinkActive="active">Magazyn</a>
      @if (auth.role() === 'Admin' || auth.role() === 'Magazynier') {
        <a routerLink="/products" routerLinkActive="active">Produkty</a>
      }
      @if (auth.role() === 'Admin' || auth.role() === 'Handlowiec') {
        <a routerLink="/customers" routerLinkActive="active">Klienci</a>
      }
    </nav>

    <div class="account">
      <span class="name">{{ auth.userName() }}</span>
      <span class="role">{{ role() }}</span>
      <button type="button" (click)="auth.logout()">Wyloguj</button>
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 26px; height: 100%; padding: 20px 0 18px; color: #fff; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 0 20px; color: #fff; font: 700 1.55rem/1 var(--font-display); }
    .brand:hover { text-decoration: none; }
    .brand img { border-radius: 6px; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.3); }
    nav { display: flex; flex-direction: column; }
    nav a { position: relative; padding: 10px 20px; color: rgb(255 255 255 / 0.82); font-size: 1.04rem; font-weight: 500; white-space: nowrap; }
    nav a:hover { background: rgb(255 255 255 / 0.08); color: #fff; text-decoration: none; }
    nav a.active { background: var(--rack-dark); color: #fff; font-weight: 600; }
    nav a.active::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 5px; background: var(--beam); }
    .account { display: flex; flex-direction: column; margin-top: auto; padding: 14px 20px 0; border-top: 1px solid rgb(255 255 255 / 0.2); }
    .name { font-weight: 600; overflow-wrap: anywhere; }
    .role { color: rgb(255 255 255 / 0.72); font-size: 0.87rem; }
    button { align-self: flex-start; margin-top: 10px; padding: 4px 12px; border: 1px solid rgb(255 255 255 / 0.45); border-radius: 4px; cursor: pointer; font-weight: 500; }
    button:hover { background: rgb(255 255 255 / 0.1); }

    @media (max-width: 1080px) {
      :host { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px 12px; height: auto; padding: 12px 0 0; }
      .brand { grid-area: 1 / 1; padding: 0 14px; }
      .account { grid-area: 1 / 2; margin: 0; padding: 0 14px 0 0; border: 0; }
      .name, .role { display: none; }
      button { margin: 0; }
      nav { grid-area: 2 / 1 / 3 / 3; min-width: 0; flex-direction: row; overflow-x: auto; }
      nav a { padding: 9px 11px; font-size: 0.98rem; }
      nav a.active::before { inset: auto 0 0 0; width: auto; height: 4px; }
    }

    @media (max-width: 420px) {
      nav a { flex: 1 0 auto; padding: 9px 7px; font-size: 0.93rem; text-align: center; }
    }
  `,
})
export class Nav {
  auth = inject(AuthService);
  role = computed(() => roleLabel(this.auth.role()));
}

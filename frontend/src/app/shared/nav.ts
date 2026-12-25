import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { InitialsPipe } from './format';
import { roleLabel } from './status';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive, InitialsPipe],
  template: `
    <a class="brand" routerLink="/orders">
      <img src="favicon.svg" alt="" width="30" height="30" />
      ObrotoSkład
    </a>

    <nav aria-label="Menu główne">
      <a routerLink="/orders" routerLinkActive="active"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6M9 10h6M9 15h6" /></svg>Zamówienia</a>
      <a routerLink="/invoices" routerLinkActive="active"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></svg>Faktury</a>
      <a routerLink="/warehouse" routerLinkActive="active"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V9l9-5 9 5v12M7 21v-9h10v9M7 16.5h10" /></svg>Magazyn</a>
      @if (auth.role() === 'Admin' || auth.role() === 'Magazynier') {
        <a routerLink="/products" routerLinkActive="active"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></svg>Produkty</a>
      }
      @if (auth.role() === 'Admin' || auth.role() === 'Handlowiec') {
        <a routerLink="/customers" routerLinkActive="active"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0M15.5 5a3.2 3.2 0 0 1 0 6M17 15a5.5 5.5 0 0 1 3.5 5" /></svg>Klienci</a>
      }
    </nav>

    <div class="account">
      <div class="who">
        <span class="avatar" aria-hidden="true">{{ auth.userName() | initials }}</span>
        <div>
          <span class="name">{{ auth.userName() }}</span>
          <span class="role">{{ role() }}</span>
        </div>
      </div>
      <button type="button" (click)="auth.logout()">Wyloguj</button>
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 26px; height: 100%; padding: 20px 0 18px; color: #fff; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 0 20px; color: #fff; font: 700 1.55rem/1 var(--font-display); }
    .brand:hover { text-decoration: none; }
    .brand img { border-radius: 6px; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.3); }
    nav { display: flex; flex-direction: column; }
    nav a { position: relative; display: flex; align-items: center; gap: 11px; padding: 10px 20px; color: rgb(255 255 255 / 0.82); font-size: 1.04rem; font-weight: 500; white-space: nowrap; }
    svg { flex: none; width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    nav a:hover { background: rgb(255 255 255 / 0.08); color: #fff; text-decoration: none; }
    nav a.active { background: var(--rack-dark); color: #fff; font-weight: 600; }
    nav a.active::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 5px; background: var(--beam); }
    .account { display: flex; flex-direction: column; margin-top: auto; padding: 14px 20px 0; border-top: 1px solid rgb(255 255 255 / 0.2); }
    .name { display: block; font-weight: 600; overflow-wrap: anywhere; }
    .role { display: block; color: rgb(255 255 255 / 0.72); font-size: 0.87rem; }
    button { align-self: flex-start; margin-top: 10px; padding: 4px 12px; border: 1px solid rgb(255 255 255 / 0.45); border-radius: 4px; cursor: pointer; font-weight: 500; }
    button:hover { background: rgb(255 255 255 / 0.1); }

    @media (max-width: 1080px) {
      :host { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px 12px; height: auto; padding: 12px 0 0; }
      .brand { grid-area: 1 / 1; padding: 0 14px; }
      .account { grid-area: 1 / 2; margin: 0; padding: 0 14px 0 0; border: 0; }
      .who { display: none; }
      button { margin: 0; }
      nav { grid-area: 2 / 1 / 3 / 3; min-width: 0; flex-direction: row; overflow-x: auto; }
      nav a { padding: 9px 11px; font-size: 0.98rem; }
      svg { display: none; }
      nav a.active::before { inset: auto 0 0 0; width: auto; height: 4px; }
    }

    @media (max-width: 420px) {
      nav a { flex: 1 0 auto; padding: 9px 7px; font-size: 0.93rem; justify-content: center; }
    }
  `,
})
export class Nav {
  auth = inject(AuthService);
  role = computed(() => roleLabel(this.auth.role()));
}

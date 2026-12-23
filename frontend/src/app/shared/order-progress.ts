import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { orderStatus } from './status';

/** Droga zamówienia przez magazyn: szkic, rezerwacja, realizacja. */
@Component({
  selector: 'app-order-progress',
  imports: [DatePipe],
  host: { '[class]': 'view().tone', '[class.detailed]': 'detailed()' },
  template: `
    @if (detailed()) {
      <ol>
        <li [class.on]="view().step >= 1">
          <span>Szkic</span>
          <small>{{ createdAt() | date: 'dd.MM.yyyy, HH:mm' }}</small>
        </li>
        <li [class.on]="view().step >= 2">
          <span>Towar zarezerwowany</span>
          <small>{{ confirmedAt() ? (confirmedAt() | date: 'dd.MM.yyyy, HH:mm') : 'po potwierdzeniu' }}</small>
        </li>
        <li [class.on]="view().step >= 3">
          <span>Zrealizowane</span>
          <small>{{ view().step >= 3 ? 'towar wydany, faktura wystawiona' : 'po wydaniu towaru' }}</small>
        </li>
      </ol>
    } @else {
      <span class="rail" aria-hidden="true">
        <i [class.on]="view().step >= 1"></i>
        <i [class.on]="view().step >= 2"></i>
        <i [class.on]="view().step >= 3"></i>
      </span>
      <span class="label">{{ view().label }}</span>
    }
  `,
  styles: `
    :host { display: inline-flex; flex-direction: column; gap: 5px; --fill: var(--rack); }
    :host.detailed { display: block; }
    :host.warn { --fill: var(--beam); }
    :host.ok { --fill: var(--ok); }
    .rail { display: grid; grid-template-columns: repeat(3, 30px); gap: 3px; }
    i { height: 6px; background: var(--line); border-radius: 1px; }
    i.on { background: var(--fill); }
    .label { font-size: 0.87rem; font-weight: 600; white-space: nowrap; }
    :host.bad .label { color: var(--bad); }
    :host.warn .label { color: var(--warn); }
    :host.ok .label { color: var(--ok); }
    ol { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; list-style: none; }
    li { border-top: 6px solid var(--line); padding-top: 8px; color: var(--muted); }
    li.on { border-color: var(--fill); color: var(--ink); }
    li span { display: block; font-weight: 600; line-height: 1.25; }
    li small { display: block; color: var(--muted); font-size: 0.82rem; }
  `,
})
export class OrderProgress {
  status = input.required<string>();
  detailed = input(false);
  createdAt = input<string | null>(null);
  confirmedAt = input<string | null>(null);

  view = computed(() => orderStatus(this.status()));
}

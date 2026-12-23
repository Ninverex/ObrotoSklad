import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Nav } from './nav';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Nav],
  template: `
    <aside class="no-print">
      <app-nav />
    </aside>
    <main>
      <router-outlet />
    </main>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 224px minmax(0, 1fr); min-height: 100vh; }
    aside { background: var(--rack); }
    app-nav { position: sticky; top: 0; max-height: 100vh; height: 100vh; }

    @media (max-width: 1080px) {
      :host { display: block; }
      app-nav { position: static; height: auto; max-height: none; }
    }

    @media print {
      :host { display: block; min-height: 0; }
    }
  `,
})
export class Shell {}

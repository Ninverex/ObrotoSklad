import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  template: `
    <section class="intro">
      <p class="brand"><img src="favicon.svg" alt="" width="34" height="34" /> ObrotoSkład</p>
      <p class="lead">Zamówienia, stany magazynowe i faktury w jednym miejscu.</p>

      <!-- regał paletowy: słupy, belki, ładunki -->
      <svg viewBox="0 0 440 300" aria-hidden="true">
        <path d="M0 287H440" stroke="#fff" stroke-opacity=".4" stroke-width="2" />
        <path fill="#7fa1d1" d="M14 24h12v262H14zM214 24h12v262h-12zM414 24h12v262h-12z" />
        <path stroke="#14427a" stroke-width="3" stroke-dasharray="3 10" d="M20 32v250M220 32v250M420 32v250" />
        <path fill="#e8610f" d="M26 108h188v11H26zM226 108h188v11H226zM26 196h188v11H26zM226 196h188v11H226z" />

        <path fill="#d9b27b" d="M45 275h150v4H45zM45 279h18v7H45zM111 279h18v7h-18zM177 279h18v7h-18zM245 275h150v4H245zM245 279h18v7h-18zM311 279h18v7h-18zM377 279h18v7h-18z" />
        <path fill="#d9b27b" d="M45 185h150v4H45zM45 189h18v7H45zM111 189h18v7h-18zM177 189h18v7h-18zM245 185h150v4H245zM245 189h18v7h-18zM311 189h18v7h-18zM377 189h18v7h-18z" />
        <path fill="#d9b27b" d="M45 97h150v4H45zM45 101h18v7H45zM111 101h18v7h-18zM177 101h18v7h-18zM245 97h150v4H245zM245 101h18v7h-18zM311 101h18v7h-18zM377 101h18v7h-18z" />

        <path fill="#c6935a" d="M50 219h70v56H50zM124 237h66v38h-66zM50 141h44v44H50zM98 141h44v44H98zM251 149h58v36h-58zM50 53h140v44H50zM251 43h62v54h-62zM317 61h73v36h-73z" />
        <path fill="#a9763f" d="M132 209h50v28h-50zM146 153h44v32h-44z" />
        <path fill="#ecd3a6" d="M79 219h12v12H79zM151 237h12v9h-12zM66 141h12v10H66zM114 141h12v10h-12zM274 149h12v9h-12zM114 53h12v12h-12zM276 43h12v12h-12zM347 61h12v9h-12z" />
        <path fill="#fff" d="M60 254h24v13H60zM62 70h30v16H62zM262 74h24v13h-24z" />

        <path fill="#cddaee" d="M254 211h132v64H254z" />
        <path stroke="#8ea9d2" stroke-width="2" d="M254 227h132M254 243h132M254 259h132" />
      </svg>
    </section>

    <main>
      <ng-content />
    </main>
  `,
  styles: `
    :host { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); min-height: 100vh; }
    .intro { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; padding: 32px clamp(24px, 5vw, 68px) 40px; background: var(--rack); color: #fff; }
    .brand { display: flex; align-items: center; gap: 12px; font: 700 1.7rem/1 var(--font-display); }
    .brand img { border-radius: 7px; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.3); }
    .lead { max-width: 13em; font: 600 clamp(2rem, 3.6vw, 3.1rem) / 1.08 var(--font-display); }
    svg { align-self: center; width: 100%; max-width: 540px; }
    main { display: flex; align-items: center; justify-content: center; padding: 32px 20px; }

    @media (max-width: 860px) {
      :host { display: flex; flex-direction: column; }
      .intro { gap: 10px; padding: 20px; }
      .lead { font-size: 1.45rem; }
      svg { display: none; }
      main { align-items: flex-start; padding-top: 28px; }
    }
  `,
})
export class AuthLayout {}

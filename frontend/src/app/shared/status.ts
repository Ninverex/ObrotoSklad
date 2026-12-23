export type Tone = 'neutral' | 'info' | 'warn' | 'ok' | 'bad';

export interface StatusView {
  label: string;
  tone: Tone;
}

/** step: 1 szkic, 2 towar zarezerwowany, 3 zrealizowane, 0 anulowane. */
export interface OrderStatusView extends StatusView {
  step: 0 | 1 | 2 | 3;
}

// API wysyła nazwy z enumów C#, razem z pisownią "Fullfiled" i "Canceled".
export function orderStatus(status: string): OrderStatusView {
  switch (status) {
    case 'Draft':
      return { label: 'Szkic', tone: 'neutral', step: 1 };
    case 'Confirmed':
      return { label: 'Potwierdzone', tone: 'info', step: 2 };
    case 'StockReserved':
      return { label: 'Zarezerwowane', tone: 'warn', step: 2 };
    case 'OnHold':
      return { label: 'Wstrzymane', tone: 'warn', step: 2 };
    case 'Fullfiled':
      return { label: 'Zrealizowane', tone: 'ok', step: 3 };
    case 'Invoiced':
      return { label: 'Zafakturowane', tone: 'ok', step: 3 };
    case 'Canceled':
      return { label: 'Anulowane', tone: 'bad', step: 0 };
    default:
      return { label: status, tone: 'neutral', step: 0 };
  }
}

export function invoiceStatus(status: string): StatusView {
  switch (status) {
    case 'Issued':
      return { label: 'Wystawiona', tone: 'info' };
    case 'Paid':
      return { label: 'Opłacona', tone: 'ok' };
    case 'Overdue':
      return { label: 'Po terminie', tone: 'bad' };
    case 'Cancelled':
      return { label: 'Anulowana', tone: 'neutral' };
    default:
      return { label: status, tone: 'neutral' };
  }
}

export function roleLabel(role: string | null): string {
  return role === 'Admin' ? 'Administrator' : (role ?? '');
}

export function movementType(type: string): StatusView & { sign: '+' | '−' | '' } {
  switch (type) {
    case 'In':
      return { label: 'Przyjęcie', tone: 'ok', sign: '+' };
    case 'Out':
      return { label: 'Wydanie', tone: 'info', sign: '−' };
    case 'Reserved':
      return { label: 'Rezerwacja', tone: 'warn', sign: '' };
    case 'Released':
      return { label: 'Zwolnienie rezerwacji', tone: 'neutral', sign: '' };
    default:
      return { label: type, tone: 'neutral', sign: '' };
  }
}

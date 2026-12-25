import { formatNumber } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

/** Kwota w złotych, np. "1 475,98 zł". */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value === null || value === undefined ? '' : `${formatNumber(value, 'pl', '1.2-2')}\u00a0zł`;
  }
}

/** Odmiana po polsku: 1 pozycja, 2 pozycje, 5 pozycji. */
export function plural(count: number, one: string, few: string, many: string): string {
  const last = count % 10;
  const lastTwo = count % 100;
  if (count === 1) return `${count} ${one}`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}

/** Inicjały do kółka przy nazwie, np. "Biuro Plus Sp. z o.o." to "BP". */
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    const words = (name ?? '').split(/\s+/).map((word) => word.replace(/^[^\p{L}\p{N}]+/u, ''));
    return words.filter(Boolean).slice(0, 2).map((word) => word[0].toLocaleUpperCase('pl')).join('');
  }
}

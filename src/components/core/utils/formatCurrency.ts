import { isEmpty } from '@/lib/core/common/isEmpty';

export function formatCurrency(value?: number | null, fractionDigits = 2): string {
  if (isEmpty(value)) {
    return '';
  }
  return Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatNumber(value?: number | null, fractionDigits = 0): string {
  if (isEmpty(value)) {
    return '';
  }
  return Intl.NumberFormat('en-US', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatCompactUSD(value: number): string {
  return Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
  }).format(value);
}

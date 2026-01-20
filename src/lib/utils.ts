import { format, formatDistanceToNow, differenceInDays, parseISO } from 'date-fns';

// Date formatting
export function formatDate(date: string | Date | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy');
}

export function formatDateShort(date: string | Date | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yy');
}

export function formatDateTime(date: string | Date | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy HH:mm');
}

export function formatRelative(date: string | Date | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function daysUntil(date: string | Date | null): number | null {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(d, new Date());
}

export function daysBetween(start: string | Date, end: string | Date | null): number {
  const startDate = typeof start === 'string' ? parseISO(start) : start;
  const endDate = end 
    ? (typeof end === 'string' ? parseISO(end) : end)
    : new Date();
  return Math.max(1, differenceInDays(endDate, startDate) + 1);
}

// Currency formatting
export function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return '-';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(amount);
}

// Calculate age from date of birth
export function calculateAge(dateOfBirth: string | null): string {
  if (!dateOfBirth) return 'Unknown';
  const dob = parseISO(dateOfBirth);
  const today = new Date();
  const years = today.getFullYear() - dob.getFullYear();
  const months = today.getMonth() - dob.getMonth();
  
  if (years < 1) {
    const totalMonths = months + (years * 12);
    return `${Math.max(0, totalMonths)} months`;
  }
  
  if (years === 1) return '1 year';
  return `${years} years`;
}

// Calculate billing amount
export function calculateBillingAmount(
  days: number,
  dailyRate: number | null,
  weeklyRate: number | null,
  preferredRate: 'daily' | 'weekly' = 'weekly'
): { amount: number; breakdown: string } {
  if (preferredRate === 'weekly' && weeklyRate) {
    const weeks = Math.floor(days / 7);
    const remainingDays = days % 7;
    const weeklyAmount = weeks * weeklyRate;
    const dailyAmount = dailyRate ? remainingDays * dailyRate : (remainingDays / 7) * weeklyRate;
    const total = weeklyAmount + dailyAmount;
    
    let breakdown = '';
    if (weeks > 0) breakdown += `${weeks} week${weeks > 1 ? 's' : ''} @ ${formatCurrency(weeklyRate)}`;
    if (remainingDays > 0 && dailyRate) {
      if (breakdown) breakdown += ' + ';
      breakdown += `${remainingDays} day${remainingDays > 1 ? 's' : ''} @ ${formatCurrency(dailyRate)}`;
    }
    
    return { amount: total, breakdown: breakdown || `${days} days` };
  }
  
  if (dailyRate) {
    return {
      amount: days * dailyRate,
      breakdown: `${days} day${days > 1 ? 's' : ''} @ ${formatCurrency(dailyRate)}`,
    };
  }
  
  return { amount: 0, breakdown: 'No rate set' };
}

// Pluralize helper
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural || `${singular}s`);
}

// Generate a simple ID for temporary use
export function generateTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Status badge colors
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Invoice status
    draft: 'bg-gray-100 text-gray-700',
    sent: 'bg-blue-100 text-blue-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-500',
    // Vaccination status
    due: 'bg-yellow-100 text-yellow-700',
    overdue_vax: 'bg-red-100 text-red-700',
    current: 'bg-green-100 text-green-700',
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
}

// Field score color
export function getFieldScoreColor(score: number | null): string {
  if (score === null) return 'text-gray-400';
  if (score >= 8) return 'text-green-600';
  if (score >= 5) return 'text-yellow-600';
  return 'text-red-600';
}

// Vaccination urgency
export function getVaccinationUrgency(daysUntilDue: number): {
  label: string;
  color: string;
} {
  if (daysUntilDue < 0) {
    return { label: 'Overdue', color: 'bg-red-100 text-red-700' };
  }
  if (daysUntilDue <= 7) {
    return { label: 'Due this week', color: 'bg-orange-100 text-orange-700' };
  }
  if (daysUntilDue <= 14) {
    return { label: 'Due in 2 weeks', color: 'bg-yellow-100 text-yellow-700' };
  }
  return { label: 'Due soon', color: 'bg-blue-100 text-blue-700' };
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

// Convert ISO date string to input date format
export function toInputDate(date: string | null): string {
  if (!date) return '';
  return date.split('T')[0];
}

// Class name helper
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

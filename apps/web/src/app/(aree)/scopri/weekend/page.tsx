import type { Metadata } from 'next';
import { Weekend } from '@/features/scopri/Weekend';

export const metadata: Metadata = { title: 'Il weekend di Noxa · Noxa' };

export default function PaginaWeekend() {
  return <Weekend />;
}

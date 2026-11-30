import type { Metadata } from 'next';
import { PreferenzeIngresso } from '@/features/preferenze/PreferenzeIngresso';

export const metadata: Metadata = { title: 'Per te · Noxa' };

export default function PaginaPreferenzeIngresso() {
  return <PreferenzeIngresso />;
}

import type { Metadata } from 'next';

import { IntestazioneArea } from '@/components/guscio/IntestazioneArea';
import { Preferenze } from '@/features/preferenze/Preferenze';

export const metadata: Metadata = { title: 'Preferenze · Noxa' };

export default function Pagina() {
  return (
    <>
      <IntestazioneArea
        titolo="Preferenze"
        indietro={{ href: '/profilo/', etichetta: 'Profilo' }}
      />
      <div className="pagina flex flex-col gap-4 pt-4 pb-8">
        <Preferenze />
      </div>
    </>
  );
}

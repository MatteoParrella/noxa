import type { Metadata } from 'next';

import { IntestazioneArea } from '@/components/guscio/IntestazioneArea';
import { MappaLocali } from '@/features/ricorda/MappaLocali';

export const metadata: Metadata = { title: 'I tuoi locali · Noxa' };

export default function Pagina() {
  return (
    <>
      <IntestazioneArea
        titolo="I tuoi locali"
        indietro={{ href: '/ricorda/', etichetta: 'Ricorda' }}
      />
      <div className="pagina flex flex-col gap-4 pt-4 pb-8">
        <MappaLocali />
      </div>
    </>
  );
}

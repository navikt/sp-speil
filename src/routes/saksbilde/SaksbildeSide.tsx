import dynamic from 'next/dynamic';
import { ReactElement } from 'react';

import { VisHvisSkrivetilgang } from '@components/VisHvisSkrivetilgang';
import { Tilbakemelding } from '@components/flexjar/Tilbakemeldinger';
import { Saksbilde } from '@saksbilde/Saksbilde';
import { HistorikkSkeleton } from '@saksbilde/historikk/komponenter/HistorikkSkeleton';
import { Sidemeny } from '@saksbilde/sidemeny/Sidemeny';
import { Venstremeny } from '@saksbilde/venstremeny/Venstremeny';
import { useTabgruppe } from '@state/tab';
import { useNySidemeny } from '@state/toggles';

const Historikk = dynamic(() => import('@saksbilde/historikk').then((mod) => mod.Historikk), {
    ssr: false,
    loading: () => <HistorikkSkeleton />,
});

export function SaksbildeSide(): ReactElement {
    const tabgruppe = useTabgruppe();
    const nySidemeny = useNySidemeny();

    return (
        <>
            {!nySidemeny && tabgruppe === 'periode' && <Venstremeny />}
            <Saksbilde />
            {nySidemeny ? <Sidemeny /> : <Historikk />}
            <VisHvisSkrivetilgang>
                <Tilbakemelding.ForSaksbilde />
            </VisHvisSkrivetilgang>
        </>
    );
}

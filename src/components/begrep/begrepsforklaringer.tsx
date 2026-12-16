import { ReactNode } from 'react';

import { LovdataLenke } from '@components/LovdataLenke';

// Utkast til PoC. Tekstene må kvalitetssikres av fagpersoner før de tas i bruk.
export const begrepsforklaringer: Partial<Record<string, ReactNode>> = {
    'Syk (AGP)':
        'Sykedag i arbeidsgiverperioden. Arbeidsgiveren betaler sykepenger de første 16 kalenderdagene, og Nav utbetaler ikke for disse dagene.',
    'Syk (Nav)': (
        <>
            Sykedag i arbeidsgiverperioden som Nav skal betale sykepenger for, jf.{' '}
            <LovdataLenke paragraf="8-17">§ 8-17</LovdataLenke> første ledd bokstav b–e. Disse dagene regnes ikke som
            forbrukte sykepengedager etter <LovdataLenke paragraf="8-12">§ 8-12</LovdataLenke>.
        </>
    ),
};

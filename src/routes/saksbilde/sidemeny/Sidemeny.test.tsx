import { Mock } from 'vitest';

import { Sidemeny } from '@saksbilde/sidemeny/Sidemeny';
import { useAktivtInntektsforhold } from '@state/inntektsforhold/inntektsforhold';
import { useActivePeriod } from '@state/periode';
import { useFetchPersonQuery } from '@state/person';
import { useTabgruppe } from '@state/tab';
import { enArbeidsgiver } from '@test-data/arbeidsgiver';
import { enBehandling } from '@test-data/behandling';
import { enBeregnetPeriode } from '@test-data/periode';
import { enPerson } from '@test-data/person';
import { render, screen } from '@test-utils';
import userEvent from '@testing-library/user-event';

vi.mock('@state/person');
vi.mock('@state/periode');
vi.mock('@state/tab');
vi.mock('@state/inntektsforhold/inntektsforhold', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@state/inntektsforhold/inntektsforhold')>()),
    useAktivtInntektsforhold: vi.fn(),
}));
vi.mock('@saksbilde/venstremeny/VenstremenyBeregnetPeriode', () => ({
    BeregnetPeriodeinnhold: ({
        visUtbetaling,
        visPeriodeinfo,
    }: {
        visUtbetaling: boolean;
        visPeriodeinfo: boolean;
    }) => (
        <div>
            Metadata for perioden{visUtbetaling && ' med utbetaling'}
            {visPeriodeinfo && <span>Periodeinfo</span>}
        </div>
    ),
}));
vi.mock('@saksbilde/venstremeny/utbetaling/Utbetaling', () => ({ Utbetaling: () => <div>Vedtaksknapper</div> }));
vi.mock('@saksbilde/historikk/Historikk', () => ({ HistorikkFane: () => <div>Historikkliste</div> }));
vi.mock('@components/OpenedDokument', () => ({ OpenedDokument: () => null }));

const periode = enBeregnetPeriode();
const arbeidsgiver = enArbeidsgiver({ behandlinger: [enBehandling({ perioder: [periode] })] });
const person = enPerson({ arbeidsgivere: [arbeidsgiver] });

describe('Sidemeny', () => {
    beforeEach(() => {
        (useFetchPersonQuery as Mock).mockReturnValue({ loading: false, data: person });
        (useActivePeriod as Mock).mockReturnValue(periode);
        (useAktivtInntektsforhold as Mock).mockReturnValue(arbeidsgiver);
        (useTabgruppe as Mock).mockReturnValue('periode');
    });

    it('viser metadata uten utbetaling og vedtaksknappene nederst i tabgruppen Periode', () => {
        render(<Sidemeny />);

        expect(screen.getByRole('tab', { name: 'Metadata', selected: true })).toBeInTheDocument();
        expect(screen.getByText('Metadata for perioden')).toBeInTheDocument();
        expect(screen.getByText('Periodeinfo')).toBeInTheDocument();
        expect(screen.getByText('Vedtaksknapper')).toBeInTheDocument();
    });

    it('viser ikke vedtaksknappene i tabgruppen Sykefraværstilfellet', () => {
        (useTabgruppe as Mock).mockReturnValue('sykefraværstilfelle');
        render(<Sidemeny />);

        expect(screen.getByText('Metadata for perioden')).toBeInTheDocument();
        expect(screen.queryByText('Periodeinfo')).not.toBeInTheDocument();
        expect(screen.queryByText('Vedtaksknapper')).not.toBeInTheDocument();
    });

    it('viser historikken i fanen Historikk og beholder vedtaksknappene', async () => {
        render(<Sidemeny />);

        await userEvent.click(screen.getByRole('tab', { name: 'Historikk' }));

        expect(screen.getByText('Historikkliste')).toBeInTheDocument();
        expect(screen.queryByText('Metadata for perioden')).not.toBeInTheDocument();
        expect(screen.getByText('Vedtaksknapper')).toBeInTheDocument();
    });
});

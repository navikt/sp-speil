import { ApiEgenskap, ApiKategori } from '@io/rest/generated/spesialist.schemas';
import { PeriodeCard } from '@saksbilde/venstremeny/PeriodeCard';
import { enArbeidsgiver } from '@test-data/arbeidsgiver';
import { enBeregnetPeriode, enUberegnetPeriode } from '@test-data/periode';
import { render, screen } from '@test-utils';

vi.mock('@state/arbeidsforhold', () => ({ useArbeidsforholdForInntektsforhold: () => [] }));

const arbeidsgiver = enArbeidsgiver();
const beregnetPeriode = {
    ...enBeregnetPeriode(),
    egenskaper: [{ egenskap: ApiEgenskap.SOKNAD, kategori: ApiKategori.Oppgavetype }],
};

describe('PeriodeCard', () => {
    it('viser tagger, sykmeldingsperiode og skjæringstidspunkt for en beregnet periode', () => {
        render(<PeriodeCard.Beregnet periode={beregnetPeriode} inntektsforhold={arbeidsgiver} />);

        expect(screen.getByText('Søknad')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Sykmeldingsperiode' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Skjæringstidspunkt' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Maksdato' })).toBeInTheDocument();
    });

    it('skjuler tagger, sykmeldingsperiode og skjæringstidspunkt for en beregnet periode uten periodeinfo', () => {
        render(
            <PeriodeCard.Beregnet periode={beregnetPeriode} inntektsforhold={arbeidsgiver} visPeriodeinfo={false} />,
        );

        expect(screen.queryByText('Søknad')).not.toBeInTheDocument();
        expect(screen.queryByRole('img', { name: 'Sykmeldingsperiode' })).not.toBeInTheDocument();
        expect(screen.queryByRole('img', { name: 'Skjæringstidspunkt' })).not.toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Maksdato' })).toBeInTheDocument();
    });

    it('skjuler tagger, sykmeldingsperiode og skjæringstidspunkt for en uberegnet periode uten periodeinfo', () => {
        render(
            <PeriodeCard.Uberegnet
                periode={enUberegnetPeriode()}
                inntektsforhold={arbeidsgiver}
                visPeriodeinfo={false}
            />,
        );

        expect(screen.queryByText('Førstegang.')).not.toBeInTheDocument();
        expect(screen.queryByRole('img', { name: 'Sykmeldingsperiode' })).not.toBeInTheDocument();
        expect(screen.queryByRole('img', { name: 'Skjæringstidspunkt' })).not.toBeInTheDocument();
    });
});

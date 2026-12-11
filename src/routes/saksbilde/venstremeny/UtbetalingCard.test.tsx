import { UtbetalingCard } from '@saksbilde/venstremeny/UtbetalingCard';
import { enArbeidsgiver } from '@test-data/arbeidsgiver';
import { enUtbetaling } from '@test-data/utbetaling';
import { render, screen } from '@test-utils';

vi.mock('@saksbilde/venstremeny/BeløpTilUtbetaling', () => ({
    BeløpTilUtbetaling: () => <div>Beløp for perioden</div>,
}));

function renderUtbetalingCard(visPeriodeinfo?: boolean) {
    render(
        <UtbetalingCard.Beregnet
            antallUtbetalingsdager={10}
            utbetaling={enUtbetaling()}
            periodePersonNettoBeløp={0}
            periodeArbeidsgiverNettoBeløp={30000}
            gammeltTotalbeløp={20000}
            inntektsforhold={enArbeidsgiver()}
            visPeriodeinfo={visPeriodeinfo}
        />,
    );
}

describe('UtbetalingCard', () => {
    it('viser sykepengegrunnlag, utbetalingsdager og beløp for perioden', () => {
        renderUtbetalingCard();

        expect(screen.getByText('Sykepengegrunnlag')).toBeInTheDocument();
        expect(screen.getByText('Utbetalingsdager')).toBeInTheDocument();
        expect(screen.getByText('Forrige beløp for perioden')).toBeInTheDocument();
        expect(screen.getByText('Beløp for perioden')).toBeInTheDocument();
    });

    it('viser bare sykepengegrunnlaget uten periodeinfo', () => {
        renderUtbetalingCard(false);

        expect(screen.getByText('Sykepengegrunnlag')).toBeInTheDocument();
        expect(screen.queryByText('Utbetalingsdager')).not.toBeInTheDocument();
        expect(screen.queryByText('Forrige beløp for perioden')).not.toBeInTheDocument();
        expect(screen.queryByText('Beløp for perioden')).not.toBeInTheDocument();
        expect(screen.queryByText('Mangler simulering')).not.toBeInTheDocument();
    });
});

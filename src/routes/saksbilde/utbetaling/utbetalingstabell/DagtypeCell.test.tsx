import { useBegrepsforklaringer } from '@state/toggles';
import { getUtbetalingstabellDag } from '@test-data/utbetalingstabell';
import { render, screen } from '@test-utils';
import { TestCellWrapper } from '@test-wrappers';
import userEvent from '@testing-library/user-event';

import { DagtypeCell } from './DagtypeCell';
import { Feriedag, SykedagNav, Utlandsoppholdsdag } from './utbetalingstabelldager';

vi.mock('@state/toggles', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@state/toggles')>()),
    useBegrepsforklaringer: vi.fn(() => false),
}));

describe('DagtypeCell', () => {
    it('viser EU-stjernene for Utlandsopphold', () => {
        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ dag: Utlandsoppholdsdag })} />
            </TestCellWrapper>,
        );

        expect(screen.getByText('Utlandsopphold')).toBeVisible();
        expect(screen.getByTestId('utlandsopphold-ikon')).toBeInTheDocument();
    });

    it('rendrer tekst for dagtype', () => {
        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erAvvist: true })} />
            </TestCellWrapper>,
        );
        expect(screen.getAllByText('Syk (Avslått)')[0]).toBeVisible();

        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erForeldet: true })} />
            </TestCellWrapper>,
        );
        expect(screen.getAllByText('Syk (Avslått)')[1]).toBeVisible();

        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erAGP: true })} />
            </TestCellWrapper>,
        );
        expect(screen.getByText('Syk (AGP)')).toBeVisible();
    });

    it('viser forklaring på Syk (AGP) og Syk (Nav) når begrepsforklaringer er på', async () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(true);
        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erAGP: true })} />
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ dag: SykedagNav, erAGP: true })} />
            </TestCellWrapper>,
        );

        expect(screen.getByRole('button', { name: 'Syk (Nav)' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Syk (AGP)' }));
        expect(screen.getByRole('dialog', { name: 'Syk (AGP)' })).toHaveTextContent(/arbeidsgiverperioden/);
    });

    it('viser farget plaster med strek for Syk (AGP) og Syk (Nav) når begrepsforklaringer er på', () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(true);
        const { container } = render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erAGP: true })} />
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ dag: SykedagNav, erAGP: true })} />
                <DagtypeCell tabelldag={getUtbetalingstabellDag()} />
            </TestCellWrapper>,
        );

        const [agp, nav, syk] = container.querySelectorAll('svg');
        expect(agp).toHaveAttribute('color', 'var(--ax-bg-brand-blue-strong)');
        expect(nav).toHaveAttribute('color', 'var(--ax-bg-danger-strong)');
        expect(syk).toHaveAttribute('color', 'var(--ax-text-neutral)');
    });

    it('bruker vanlig farge på plasteret når begrepsforklaringer er av', () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(false);
        const { container } = render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag({ erAGP: true })} />
            </TestCellWrapper>,
        );

        expect(container.querySelector('svg path')).toHaveAttribute('fill', 'var(--ax-text-neutral)');
    });

    it('prioriterer typen til den overstyrte dagen', () => {
        render(
            <TestCellWrapper>
                <DagtypeCell
                    tabelldag={getUtbetalingstabellDag()}
                    overstyrtDag={getUtbetalingstabellDag({ dag: Feriedag })}
                />
            </TestCellWrapper>,
        );

        expect(screen.getByText('Ferie')).toBeVisible();
    });

    it('rendrer tekst for overstyringsindikatoren når vi overstyrer fra Syk til Ferie', async () => {
        render(
            <TestCellWrapper>
                <DagtypeCell
                    tabelldag={getUtbetalingstabellDag()}
                    overstyrtDag={getUtbetalingstabellDag({ dag: Feriedag })}
                />
            </TestCellWrapper>,
        );
        const indikator = screen.getByTestId('infotrekant');
        expect(indikator).toBeVisible();

        await userEvent.hover(indikator);
        expect(screen.getByText('Endret fra Syk')).toBeVisible();
    });

    it('rendrer ikke infotrekant når vi ikke overstyrer', () => {
        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag()} />
            </TestCellWrapper>,
        );
        expect(screen.queryByTestId('infotrekant')).not.toBeInTheDocument();
    });

    it('rendrer infotrekant når vi legger til dag', async () => {
        render(
            <TestCellWrapper>
                <DagtypeCell tabelldag={getUtbetalingstabellDag()} overstyrtDag={getUtbetalingstabellDag()} />
            </TestCellWrapper>,
        );
        const indikator = screen.getByTestId('infotrekant');
        expect(indikator).toBeVisible();

        await userEvent.hover(indikator);
        expect(
            screen.getByText('Ny dag. Endringene vil oppdateres og kalkuleres etter du har trykket på ferdig'),
        ).toBeVisible();
    });
});

import { useAddOpenedDocument } from '@saksbilde/historikk/hendelser/dokument/dokument';
import { HistorikkSkeleton } from '@saksbilde/historikk/komponenter/HistorikkSkeleton';
import { useFilterState } from '@saksbilde/historikk/state';
import { render, screen } from '@test-utils';
import userEvent from '@testing-library/user-event';

function innholdsbredde(): string {
    return (screen.getByRole('separator').nextElementSibling as HTMLElement).style.width;
}

function HistorikkSkeletonMedÅpentDokument() {
    const leggTilÅpentDokument = useAddOpenedDocument();
    return (
        <>
            <button
                onClick={() =>
                    leggTilÅpentDokument({
                        dokumentId: 'dokument-1',
                        aktørId: '1234567890123',
                        dokumenttype: 'Søknad',
                        timestamp: '2023-04-01T00:00:00',
                    })
                }
            >
                Åpne søknad
            </button>
            <HistorikkSkeleton />
        </>
    );
}

function HistorikkSkeletonMedDokumentfilter() {
    const [, setFilter] = useFilterState();
    return (
        <>
            <button onClick={() => setFilter('Dokument')}>Vis dokumenter</button>
            <HistorikkSkeleton />
        </>
    );
}

describe('HistorikkSkeleton', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    it('har standardbredden og en lys grå skillelinje', () => {
        render(<HistorikkSkeleton />);

        expect(innholdsbredde()).toBe('320px');
        expect(screen.getByRole('separator')).toHaveClass('border-l-ax-border-neutral-subtle');
    });

    it('har bredden saksbehandleren har dratt historikken til', () => {
        localStorage.setItem('historikkBredde', '450');

        render(<HistorikkSkeleton />);

        expect(innholdsbredde()).toBe('450px');
    });

    it('er lukket når saksbehandleren har lukket historikken', () => {
        sessionStorage.setItem('showHistorikkState', 'false');

        render(<HistorikkSkeleton />);

        expect(screen.getByRole('separator')).toHaveClass('w-0');
        expect(screen.getByRole('separator')).not.toHaveClass('border-l');
    });

    it('holder av plass til dokumentene saksbehandleren har åpnet', async () => {
        render(<HistorikkSkeletonMedÅpentDokument />);

        await userEvent.click(screen.getByRole('button', { name: 'Åpne søknad' }));

        expect(screen.getByText('SØ')).toBeInTheDocument();
    });

    it('holder av plass til knappen for å skrive notat', () => {
        render(<HistorikkSkeleton />);

        expect(screen.getByText('Skriv nytt notat')).toBeInTheDocument();
    });

    it('har tittelen til filteret og ingen notatknapp når dokumentene vises', async () => {
        render(<HistorikkSkeletonMedDokumentfilter />);

        await userEvent.click(screen.getByRole('button', { name: 'Vis dokumenter' }));

        expect(screen.getByText('DOKUMENTER')).toBeInTheDocument();
        expect(screen.queryByText('Skriv nytt notat')).not.toBeInTheDocument();
    });

    it('har ingen notatknapp for historikken til en tilkommen inntekt', () => {
        render(<HistorikkSkeleton erTilkommenInntekt />);

        expect(screen.getByText('HISTORIKK')).toBeInTheDocument();
        expect(screen.queryByText('Skriv nytt notat')).not.toBeInTheDocument();
    });
});

import { Begrep } from '@components/begrep/Begrep';
import { useBegrepsforklaringer } from '@state/toggles';
import { render, screen } from '@test-utils';
import userEvent from '@testing-library/user-event';

vi.mock('@state/toggles', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@state/toggles')>()),
    useBegrepsforklaringer: vi.fn(),
}));

describe('Begrep', () => {
    it('viser bare teksten når togglen er av', () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(false);
        render(<Begrep>Syk (AGP)</Begrep>);

        expect(screen.getByText('Syk (AGP)')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Syk (AGP)' })).not.toBeInTheDocument();
    });

    it('viser bare teksten når begrepet mangler forklaring', () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(true);
        render(<Begrep>Syk</Begrep>);

        expect(screen.getByText('Syk')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Syk' })).not.toBeInTheDocument();
    });

    it('åpner forklaringen når saksbehandler klikker på begrepet', async () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(true);
        render(<Begrep>Syk (AGP)</Begrep>);

        await userEvent.click(screen.getByRole('button', { name: 'Syk (AGP)' }));

        const dialog = screen.getByRole('dialog', { name: 'Syk (AGP)' });
        expect(dialog).toHaveTextContent(/Arbeidsgiveren betaler sykepenger de første 16 kalenderdagene/);
    });

    it('lenker til paragrafene i Lovdata Pro i forklaringen på Syk (Nav)', async () => {
        vi.mocked(useBegrepsforklaringer).mockReturnValue(true);
        render(<Begrep>Syk (Nav)</Begrep>);

        await userEvent.click(screen.getByRole('button', { name: 'Syk (Nav)' }));

        const dialog = screen.getByRole('dialog', { name: 'Syk (Nav)' });
        expect(dialog).toHaveTextContent(/regnes ikke som forbrukte sykepengedager etter § 8-12\./);
        expect(screen.getByRole('link', { name: '§ 8-17' })).toHaveAttribute(
            'href',
            'https://lovdata.no/pro/#document/NL/lov/1997-02-28-19/§8-17',
        );
        expect(screen.getByRole('link', { name: '§ 8-12' })).toHaveAttribute(
            'href',
            'https://lovdata.no/pro/#document/NL/lov/1997-02-28-19/§8-12',
        );
    });
});

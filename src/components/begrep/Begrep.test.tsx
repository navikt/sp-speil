import { Begrep } from '@components/begrep/Begrep';
import { render, screen } from '@test-utils';
import userEvent from '@testing-library/user-event';

describe('Begrep', () => {
    it('viser bare teksten når begrepet mangler forklaring', () => {
        render(<Begrep>Syk</Begrep>);

        expect(screen.getByText('Syk')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Syk' })).not.toBeInTheDocument();
    });

    it('åpner forklaringen når saksbehandler klikker på begrepet', async () => {
        render(<Begrep>Syk (AGP)</Begrep>);

        await userEvent.click(screen.getByRole('button', { name: 'Syk (AGP)' }));

        const dialog = screen.getByRole('dialog', { name: 'Syk (AGP)' });
        expect(dialog).toHaveTextContent(/Arbeidsgiveren betaler sykepenger de første 16 kalenderdagene/);
    });

    it('lenker til paragrafene i Lovdata Pro i forklaringen på Syk (Nav)', async () => {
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

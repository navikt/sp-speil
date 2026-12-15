import mockRouter from 'next-router-mock';

import { render, screen } from '@test-utils';
import userEvent from '@testing-library/user-event';

import { UserMenu } from './UserMenu';

const miljø = vi.hoisted(() => ({ erUtvikling: true }));

vi.mock('@/env', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/env')>()),
    get erUtvikling() {
        return miljø.erUtvikling;
    },
}));

// DarkModeToggle henter ActionMenu fra '@navikt/ds-react/ActionMenu', som får en annen kontekst enn UserMenu i Vitest.
vi.mock('@components/DarkModeToggle', () => ({ DarkModeToggle: () => null }));

beforeEach(() => {
    miljø.erUtvikling = true;
    mockRouter.setCurrentUrl('/person/abc/dagoversikt');
});

describe('UserMenu', () => {
    it('lenker til personvernsiden med siden saksbehandleren er på', async () => {
        await åpneMenyen();

        expect(screen.getByRole('menuitem', { name: 'Personvern' })).toHaveAttribute(
            'href',
            '/personvern?fra=%2Fperson%2Fabc%2Fdagoversikt',
        );
    });

    it('viser ikke personvernsiden i prod', async () => {
        miljø.erUtvikling = false;

        await åpneMenyen();

        expect(screen.queryByRole('menuitem', { name: 'Personvern' })).not.toBeInTheDocument();
    });
});

async function åpneMenyen() {
    render(<UserMenu />);
    await userEvent.click(screen.getByRole('button'));
    await screen.findByRole('menuitem', { name: 'Logg ut' });
}

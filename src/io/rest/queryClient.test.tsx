import { ReactElement } from 'react';

import { HttpError } from '@app/fetch/fetchClient';
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { render, screen } from '@test-utils';

import { lagQueryClient } from './queryClient';

describe('lagQueryClient', () => {
    it('henter ikke en feilet spørring på nytt når en ny komponent tar den i bruk', async () => {
        const hent = vi.fn(() => Promise.reject(httpError(404)));

        render(
            <QueryClientProvider client={lagQueryClient()}>
                <VenterPåSpørring hent={hent} />
            </QueryClientProvider>,
        );

        await new Promise((resolve) => setTimeout(resolve, 100));

        expect(hent).toHaveBeenCalledTimes(1);
        expect(screen.getByText('Innhold')).toBeInTheDocument();
    });
});

// Samme mønster som layouten for personen: innholdet vises ikke før spørringen er ferdig, og innholdet bruker spørringen selv
function VenterPåSpørring({ hent }: { hent: () => Promise<string> }): ReactElement {
    const { isPending } = useQuery({ queryKey: ['person'], queryFn: hent });
    if (isPending) return <div />;
    return <Innhold hent={hent} />;
}

function Innhold({ hent }: { hent: () => Promise<string> }): ReactElement {
    useQuery({ queryKey: ['person'], queryFn: hent });
    return <div>Innhold</div>;
}

function httpError(status: number): HttpError {
    const error: HttpError = new Error(`Request failed with status code ${status}`);
    error.status = status;
    return error;
}

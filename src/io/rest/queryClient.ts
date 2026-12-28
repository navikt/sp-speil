import { QueryClient } from '@tanstack/react-query';

import { prøvPåNyttVedForbigåendeFeil } from './retry';

export function lagQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: prøvPåNyttVedForbigåendeFeil,
                // En feilet spørring uten data går tilbake til pending når den hentes på nytt. Skjuler en forelder
                // innholdet mens spørringen er pending, og innholdet bruker samme spørring, blir det en evig løkke.
                retryOnMount: false,
            },
        },
    });
}

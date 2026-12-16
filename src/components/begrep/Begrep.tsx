import { ReactNode } from 'react';

import { BodyLong, Lookup } from '@navikt/ds-react';

import { useBegrepsforklaringer } from '@state/toggles';

import { begrepsforklaringer } from './begrepsforklaringer';

interface BegrepProps {
    children: string;
}

/**
 * Viser begrepet som en Aksel Lookup med forklaring når togglen er på og begrepet har en forklaring.
 * Ellers vises bare teksten.
 */
export function Begrep({ children }: BegrepProps): ReactNode {
    const visForklaring = useBegrepsforklaringer();
    const forklaring = begrepsforklaringer[children];

    if (!visForklaring || forklaring === undefined) return children;

    return (
        <Lookup word={children}>
            <BodyLong size="small">{forklaring}</BodyLong>
        </Lookup>
    );
}

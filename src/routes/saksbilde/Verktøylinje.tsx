import { Box } from '@navikt/ds-react';

import { ApiSaksbildePerson } from '@io/rest/generated/spesialist.schemas';
import { ArbeidstidsvurderingVisning } from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/ArbeidstidsvurderingVisning';
import { useArbeidstidsvurdering } from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/useArbeidstidsvurdering';
import { ActivePeriod } from '@typer/shared';

interface VerktøylinjeProps {
    person: ApiSaksbildePerson;
    aktivPeriode: ActivePeriod;
}

// Arbeidstiden vurderes fra dagoversikten. Her vises bare en vurdering som allerede er gjort.
export const Verktøylinje = ({ person, aktivPeriode }: VerktøylinjeProps) => {
    const { oppkuttedePerioder, minimumSykdomsgradsoverstyringer, visesSomLesevisning } = useArbeidstidsvurdering(
        person,
        aktivPeriode,
    );

    if (!visesSomLesevisning) return null;

    return (
        <Box background="neutral-soft" padding="space-8" borderWidth="0 0 1 0" borderColor="neutral-subtle">
            <ArbeidstidsvurderingVisning
                oppkuttedePerioder={oppkuttedePerioder}
                minimumSykdomsgradsoverstyringer={minimumSykdomsgradsoverstyringer}
            />
        </Box>
    );
};

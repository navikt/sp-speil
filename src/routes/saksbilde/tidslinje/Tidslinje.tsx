import { useParams } from 'next/navigation';
import { ReactElement } from 'react';

import { Bleed, BodyShort, Box, HStack, Skeleton, VStack } from '@navikt/ds-react';

import { ErrorBoundary } from '@components/ErrorBoundary';
import { useOrganisasjonerQuery } from '@external/sparkel-aareg/useOrganisasjonQuery';
import { TidslinjeContent } from '@saksbilde/tidslinje/TidslinjeContent';
import { useLagredeTidslinjerader } from '@saksbilde/tidslinje/lagredeTidslinjerader';
import { finnAlleInntektsforhold } from '@state/inntektsforhold/inntektsforhold';
import { useActivePeriod } from '@state/periode';
import { useFetchPersonQuery } from '@state/person';
import { finnSykefraværstilfelle } from '@state/sykefraværstilfelle';
import { useTabgruppe } from '@state/tab';
import { useHentTilkommenInntektQuery } from '@state/tilkommenInntekt';

export function Tidslinje(): ReactElement {
    return (
        <ErrorBoundary fallback={<TimelineError />}>
            <TidslinjeContainer />
        </ErrorBoundary>
    );
}

function TidslinjeContainer(): ReactElement | null {
    const { loading, data: person = null } = useFetchPersonQuery();
    const activePeriod = useActivePeriod(person);
    const tabgruppe = useTabgruppe();
    const { personPseudoId } = useParams<{ personPseudoId: string }>();
    const { data: tilkomneInntekter } = useHentTilkommenInntektQuery(personPseudoId);
    const { isLoading: henterOrganisasjonsnavn } = useOrganisasjonerQuery(
        tilkomneInntekter?.map((inntektskilde) => inntektskilde.organisasjonsnummer) ?? [],
    );

    if (loading || henterOrganisasjonsnavn) {
        return <TimelineSkeleton />;
    }
    if (!person) {
        return null;
    }

    const inntektsforhold = finnAlleInntektsforhold(person);
    const perioderISykefraværstilfellet =
        tabgruppe === 'sykefraværstilfelle' && activePeriod
            ? new Set(finnSykefraværstilfelle(person, activePeriod).perioder.map((periode) => periode.id))
            : new Set<string>();

    return (
        <TidslinjeContent
            person={person}
            inntektsforhold={inntektsforhold}
            activePeriod={activePeriod}
            perioderISykefraværstilfellet={perioderISykefraværstilfellet}
        />
    );
}

function TimelineSkeleton(): ReactElement {
    const { personPseudoId } = useParams<{ personPseudoId: string }>();
    const rader = Array.from({ length: useLagredeTidslinjerader(personPseudoId) ?? 1 }, (_, index) => index);

    return (
        <VStack
            gap="space-16"
            paddingInline="space-24"
            paddingBlock="space-32 space-16"
            className="border-b border-b-ax-border-neutral-subtle [grid-area:timeline]"
        >
            <HStack gap="space-16" wrap={false}>
                <Bleed marginInline="space-8 space-0" asChild>
                    <VStack width="15.875rem" minWidth="15.875rem">
                        <Box height="1.5rem" />
                        <VStack gap="space-24" paddingBlock="space-12">
                            {rader.map((rad) => (
                                <Skeleton key={rad} variant="rounded" width="12.5rem" height="1.5rem" />
                            ))}
                        </VStack>
                    </VStack>
                </Bleed>
                <VStack flexGrow="1" overflowX="scroll" paddingBlock="space-0 space-16">
                    <Box height="1.5rem" />
                    <VStack gap="space-24" paddingBlock="space-12">
                        {rader.map((rad) => (
                            <Skeleton key={rad} data-tidslinje-skjelettrad variant="rounded" height="1.5rem" />
                        ))}
                    </VStack>
                </VStack>
            </HStack>
            <HStack justify="end">
                <Skeleton variant="rounded" width="15.5rem" height="2rem" />
            </HStack>
        </VStack>
    );
}

function TimelineError(): ReactElement {
    return (
        <div className="w-full border-b border-b-ax-border-neutral-subtle bg-ax-bg-danger-soft p-6 [grid-area:timeline]">
            <BodyShort>Det har skjedd en feil. Kan ikke vise tidslinjen for denne personen.</BodyShort>
        </div>
    );
}

import { ReactElement } from 'react';

import { BodyShort, Box, HStack, Tabs, VStack } from '@navikt/ds-react';

import { ErrorBoundary } from '@components/ErrorBoundary';
import { OpenedDokument } from '@components/OpenedDokument';
import { ApiBeregnetPeriode, ApiSaksbildePerson } from '@io/rest/generated/spesialist.schemas';
import { HistorikkFane } from '@saksbilde/historikk/Historikk';
import { HarVurderbareVarsler } from '@saksbilde/venstremeny/HarVurderbareVarsler';
import { PeriodeCard } from '@saksbilde/venstremeny/PeriodeCard';
import { UtbetalingCard } from '@saksbilde/venstremeny/UtbetalingCard';
import { BeregnetPeriodeinnhold } from '@saksbilde/venstremeny/VenstremenyBeregnetPeriode';
import { UberegnetPeriodeinnhold } from '@saksbilde/venstremeny/VenstremenyUberegnetPeriode';
import { Utbetaling } from '@saksbilde/venstremeny/utbetaling/Utbetaling';
import { Inntektsforhold, tilReferanse, useAktivtInntektsforhold } from '@state/inntektsforhold/inntektsforhold';
import { useActivePeriod } from '@state/periode';
import { useFetchPersonQuery } from '@state/person';
import { useTabgruppe } from '@state/tab';
import { isArbeidsgiver, isBeregnetPeriode, isGhostPeriode, isUberegnetPeriode } from '@utils/typeguards';

// Erstatter venstremenyen og historikkmenyen når togglen «Ny sidemeny» er på
export function Sidemeny(): ReactElement {
    const { data: person = null } = useFetchPersonQuery();

    return (
        <HStack wrap={false} className="[grid-area:høyremeny]">
            {person && <OpenedDokument person={person} />}
            <VStack as="aside" aria-label="Sidemeny" className="w-[315px] shrink-0 border-l border-ax-neutral-500">
                {person && (
                    <ErrorBoundary fallback={<Feilmelding tekst="Kan ikke vise perioder med varsler." />}>
                        <Box padding="space-16" className="empty:hidden">
                            <HarVurderbareVarsler person={person} somExpansionCard />
                        </Box>
                    </ErrorBoundary>
                )}
                <Tabs defaultValue="metadata" size="small" fill>
                    <Tabs.List>
                        <Tabs.Tab value="metadata" label="Metadata" />
                        <Tabs.Tab value="historikk" label="Historikk" />
                    </Tabs.List>
                    <Tabs.Panel value="metadata">
                        <ErrorBoundary fallback={<Feilmelding tekst="Kan ikke vise metadata for perioden." />}>
                            <Metadata />
                        </ErrorBoundary>
                    </Tabs.Panel>
                    <Tabs.Panel value="historikk">
                        <Box padding="space-16">
                            <ErrorBoundary fallback={<Feilmelding tekst="Kan ikke vise historikken." />}>
                                <HistorikkFane />
                            </ErrorBoundary>
                        </Box>
                    </Tabs.Panel>
                </Tabs>
                <ErrorBoundary fallback={<Feilmelding tekst="Kan ikke vise vedtaksknappene." />}>
                    <Vedtak />
                </ErrorBoundary>
            </VStack>
        </HStack>
    );
}

function Metadata(): ReactElement | null {
    const { loading, data: person = null } = useFetchPersonQuery();
    const aktivPeriode = useActivePeriod(person);
    const inntektsforhold = useAktivtInntektsforhold(person);
    // Sykepengegrunnlag og inngangsvilkår gjelder hele sykefraværstilfellet, ikke én vedtaksperiode
    const visPeriodeinfo = useTabgruppe() === 'periode';

    if (loading) {
        return (
            <Metadataramme>
                <PeriodeCard.Skeleton />
                <UtbetalingCard.Skeleton />
            </Metadataramme>
        );
    }

    if (!person || !inntektsforhold) return null;

    if (isGhostPeriode(aktivPeriode) && isArbeidsgiver(inntektsforhold)) {
        return (
            <Metadataramme>
                <PeriodeCard.Ghost inntektsforhold={inntektsforhold} />
            </Metadataramme>
        );
    }

    if (isBeregnetPeriode(aktivPeriode)) {
        return (
            <Metadataramme>
                <BeregnetPeriodeinnhold
                    activePeriod={aktivPeriode}
                    currentPerson={person}
                    inntektsforhold={inntektsforhold}
                    visUtbetaling={false}
                    visPeriodeinfo={visPeriodeinfo}
                    visVurderbareVarsler={false}
                />
            </Metadataramme>
        );
    }

    if (isUberegnetPeriode(aktivPeriode)) {
        return (
            <Metadataramme>
                <UberegnetPeriodeinnhold
                    key={aktivPeriode.vedtaksperiodeId}
                    activePeriod={aktivPeriode}
                    inntektsforhold={inntektsforhold}
                    currentPerson={person}
                    visPeriodeinfo={visPeriodeinfo}
                    visVurderbareVarsler={false}
                />
            </Metadataramme>
        );
    }

    return null;
}

// Begrunnelse og vedtaksknapper vises bare i fanene for vedtaksperioden, som i skissen
function Vedtak(): ReactElement | null {
    const { data: person = null } = useFetchPersonQuery();
    const aktivPeriode = useActivePeriod(person);
    const inntektsforhold = useAktivtInntektsforhold(person);
    const tabgruppe = useTabgruppe();

    if (tabgruppe !== 'periode' || !person || !inntektsforhold || !isBeregnetPeriode(aktivPeriode)) return null;

    return <Vedtaksområde periode={aktivPeriode} person={person} inntektsforhold={inntektsforhold} />;
}

interface VedtaksområdeProps {
    periode: ApiBeregnetPeriode;
    person: ApiSaksbildePerson;
    inntektsforhold: Inntektsforhold;
}

function Vedtaksområde({ periode, person, inntektsforhold }: VedtaksområdeProps): ReactElement {
    // Utbetaling rendrer null når perioden ikke har oppgave, og da skjuler empty:hidden den grå flaten
    return (
        <Box
            padding="space-16"
            background="neutral-soft"
            borderWidth="1 0 0 0"
            borderColor="neutral-subtle"
            className="sticky bottom-0 mt-auto empty:hidden"
        >
            <Utbetaling period={periode} person={person} inntektsforholdReferanse={tilReferanse(inntektsforhold)} />
        </Box>
    );
}

function Metadataramme({ children }: { children: ReactElement | ReactElement[] }): ReactElement {
    return (
        <VStack gap="space-32" padding="space-16">
            {children}
        </VStack>
    );
}

function Feilmelding({ tekst }: { tekst: string }): ReactElement {
    return (
        <Box padding="space-16">
            <BodyShort>Det har skjedd en feil. {tekst}</BodyShort>
        </Box>
    );
}

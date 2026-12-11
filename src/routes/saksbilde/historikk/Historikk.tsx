import { useParams } from 'next/navigation';
import { ReactElement } from 'react';

import { Bleed, BodyShort, Chips, LocalAlert, Skeleton, VStack } from '@navikt/ds-react';

import { ErrorBoundary } from '@components/ErrorBoundary';
import { Key, useKeyboard } from '@hooks/useKeyboard';
import { useGetNotaterForVedtaksperiode } from '@io/rest/generated/notater/notater';
import { historikkFeil } from '@saksbilde/historikk/HistorikkFeil';
import { HistorikkListe, HistorikkVisning } from '@saksbilde/historikk/HistorikkVisning';
import { HistorikkSkeleton } from '@saksbilde/historikk/komponenter/HistorikkSkeleton';
import {
    useFilterState,
    useFilteredHistorikk,
    useShowHistorikkState,
    useShowHøyremenyState,
} from '@saksbilde/historikk/state';
import { useActivePeriod } from '@state/periode';
import { useFetchPersonQuery } from '@state/person';
import { useHentSaksbehandlerhandlinger } from '@state/saksbehandlerhandlinger';
import { Filtertype } from '@typer/historikk';
import { isAnnullertBeregnetPeriode, isGhostPeriode } from '@utils/typeguards';

function useHistorikkdata() {
    const { personPseudoId } = useParams<{ personPseudoId: string }>();
    const { loading, data: person = null } = useFetchPersonQuery();
    const aktivPeriode = useActivePeriod(person);
    const vedtaksperiodeId = (isGhostPeriode(aktivPeriode) ? undefined : aktivPeriode?.vedtaksperiodeId) ?? '';
    const {
        data: notatData,
        isLoading: notaterLoading,
        isError: harNotatError,
    } = useGetNotaterForVedtaksperiode(vedtaksperiodeId);
    const { data: saksbehandlerhandlinger, isLoading: saksbehandlerhandlingerLoading } =
        useHentSaksbehandlerhandlinger(personPseudoId);
    const historikk = useFilteredHistorikk(person, notatData ?? [], saksbehandlerhandlinger ?? []);
    const [filter, setFilter] = useFilterState();

    return {
        laster: loading || notaterLoading || saksbehandlerhandlingerLoading,
        person,
        aktivPeriode,
        historikk,
        filter,
        setFilter,
        harNotatError,
    };
}

function HistorikkWithContent(): ReactElement | null {
    const { laster, person, aktivPeriode, historikk, filter, harNotatError } = useHistorikkdata();
    const [showHistorikk, setShowHistorikk] = useShowHistorikkState();
    const [showHøyremeny] = useShowHøyremenyState();

    useKeyboard([
        {
            key: Key.H,
            action: () => setShowHistorikk(!showHistorikk),
            ignoreIfModifiers: false,
            modifier: Key.Alt,
        },
    ]);

    if (laster) return <HistorikkSkeleton />;
    else if (aktivPeriode == null || person == null || isGhostPeriode(aktivPeriode)) return null;

    return (
        <HistorikkVisning
            person={person}
            historikk={historikk}
            filter={filter}
            vedtaksperiodeId={aktivPeriode.vedtaksperiodeId}
            erAnnullertBeregnetPeriode={isAnnullertBeregnetPeriode(aktivPeriode)}
            visHistorikk={showHistorikk}
            visHøyremeny={showHøyremeny}
            harNotatError={harNotatError}
            lukkHistorikk={() => setShowHistorikk(false)}
        />
    );
}

export function Historikk(): ReactElement {
    return (
        <ErrorBoundary fallback={historikkFeil}>
            <HistorikkWithContent />
        </ErrorBoundary>
    );
}

const filtre: { filter: Filtertype; tekst: string }[] = [
    { filter: 'Historikk', tekst: 'Alt' },
    { filter: 'Dokument', tekst: 'Dokumenter' },
    { filter: 'Notat', tekst: 'Notater' },
    { filter: 'Overstyring', tekst: 'Overstyringer' },
];

// Historikken som fane i den nye sidemenyen, uten egen lukkeknapp og ikonmeny
export function HistorikkFane(): ReactElement | null {
    const { laster, person, aktivPeriode, historikk, filter, setFilter, harNotatError } = useHistorikkdata();

    if (laster) return <Skeleton variant="rounded" height={160} />;
    if (aktivPeriode == null || person == null || isGhostPeriode(aktivPeriode)) {
        return <BodyShort>Det finnes ingen historikk for denne perioden.</BodyShort>;
    }

    return (
        <VStack gap="space-16">
            {harNotatError && (
                <LocalAlert status="error" size="small" as="div">
                    <LocalAlert.Header>
                        <LocalAlert.Title>Kunne ikke hente notater</LocalAlert.Title>
                    </LocalAlert.Header>
                </LocalAlert>
            )}
            <Chips size="small" aria-label="Filtrer historikken">
                {filtre.map(({ filter: f, tekst }) => (
                    <Chips.Toggle key={f} selected={filter === f} onClick={() => setFilter(f)} checkmark={false}>
                        {tekst}
                    </Chips.Toggle>
                ))}
            </Chips>
            <Bleed marginInline="space-16">
                <HistorikkListe
                    person={person}
                    historikk={historikk}
                    filter={filter}
                    vedtaksperiodeId={aktivPeriode.vedtaksperiodeId}
                    erAnnullertBeregnetPeriode={isAnnullertBeregnetPeriode(aktivPeriode)}
                />
            </Bleed>
        </VStack>
    );
}

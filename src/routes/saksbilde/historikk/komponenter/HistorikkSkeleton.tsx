import { ReactElement } from 'react';

import { PlusCircleFillIcon } from '@navikt/aksel-icons';
import { BodyShort, Button, HStack, Skeleton, VStack } from '@navikt/ds-react';

import { OpenedDokumentSkeleton } from '@components/OpenedDokument';
import { JusterbarSidemeny } from '@components/justerbarSidemeny/JusterbarSidemeny';
import { getHistorikkTitle } from '@saksbilde/historikk/constants/historikkTitles';
import { useFilterState, useShowHistorikkState, useShowHøyremenyState } from '@saksbilde/historikk/state';

import historikkmenyStyles from '../Historikkmeny.module.css';

interface HistorikkSkeletonProps {
    erTilkommenInntekt?: boolean;
}

export function HistorikkSkeleton({ erTilkommenInntekt = false }: HistorikkSkeletonProps): ReactElement {
    const [showHistorikk] = useShowHistorikkState();
    const [showHøyremeny] = useShowHøyremenyState();
    const [filter] = useFilterState();
    const tittel = erTilkommenInntekt ? 'HISTORIKK' : getHistorikkTitle(filter);
    const visNotat = !erTilkommenInntekt && filter !== 'Dokument' && filter !== 'Overstyring';

    return (
        <HStack style={{ gridArea: 'høyremeny' }}>
            <JusterbarSidemeny
                defaultBredde={320}
                visSidemeny={showHøyremeny && showHistorikk}
                localStorageNavn="historikkBredde"
            >
                <VStack className="overflow-hidden">
                    <HStack padding="space-16" justify="space-between" align="center">
                        <BodyShort size="small">{tittel}</BodyShort>
                        <Skeleton variant="rounded" width="1.5rem" height="1.5rem" />
                    </HStack>
                    <VStack as="ul" paddingInline="space-16" paddingBlock="space-0 space-32">
                        {visNotat && <NotatSkeleton />}
                        <HistorikkhendelseSkeleton enLinje />
                        <HistorikkhendelseSkeleton />
                        <HistorikkhendelseSkeleton />
                    </VStack>
                </VStack>
            </JusterbarSidemeny>
            {showHøyremeny && <OpenedDokumentSkeleton />}
            <VStack gap="space-24" paddingBlock="space-24" className={historikkmenyStyles.historikkmeny}>
                <Skeleton variant="circle" width="2rem" height="2rem" />
                <Skeleton variant="circle" width="2rem" height="2rem" />
                <Skeleton variant="circle" width="2rem" height="2rem" />
                <Skeleton variant="circle" width="2rem" height="2rem" />
            </VStack>
        </HStack>
    );
}

function NotatSkeleton(): ReactElement {
    return (
        <VStack as="li" align="start" paddingBlock="space-0 space-16" className="border-b border-ax-border-neutral">
            <Skeleton variant="rounded" className="flex">
                <Button size="small" variant="tertiary" icon={<PlusCircleFillIcon aria-hidden fontSize="1.5rem" />}>
                    Skriv nytt notat
                </Button>
            </Skeleton>
        </VStack>
    );
}

interface HistorikkhendelseSkeletonProps {
    enLinje?: boolean;
}

function HistorikkhendelseSkeleton({ enLinje }: HistorikkhendelseSkeletonProps): ReactElement {
    return (
        <HStack
            as="li"
            gap="space-8"
            paddingBlock="space-16"
            wrap={false}
            className="border-ax-border-neutral not-last:border-b"
        >
            <Skeleton variant="rounded" width="1.25rem" height="1.25rem" />
            <VStack gap="space-4" flexGrow="1">
                <Skeleton variant="text" width="100%" />
                {!enLinje && <Skeleton variant="text" width="4.625rem" />}
                {!enLinje && <Skeleton variant="text" width="7.5rem" />}
            </VStack>
        </HStack>
    );
}

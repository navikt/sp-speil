import { useParams } from 'next/navigation';
import { PropsWithChildren, ReactElement } from 'react';

import { BodyShort, HStack, Skeleton } from '@navikt/ds-react';

import { ErrorBoundary } from '@components/ErrorBoundary';
import {
    useGetBehandlendeEnhetForPerson,
    useGetKrrRegistrertStatusForPerson,
    useGetPerson,
    useGetSaksbehandlerStans,
} from '@io/rest/generated/personer/personer';
import { useGetBruker } from '@io/rest/generated/saksbehandlere/saksbehandlere';
import { ApiPersonKjønn } from '@io/rest/generated/spesialist.schemas';
import { useFetchPersonQuery } from '@state/person';
import { cn } from '@utils/tw';

import { GenderIcon } from './GenderIcon';
import { PersonHeaderWithContent } from './PersonHeaderWithContent';

export function PersonHeaderSeparator(): ReactElement {
    return (
        <BodyShort as="span" aria-hidden="true" className="mx-4">
            /
        </BodyShort>
    );
}

export function PersonHeaderFrame({ children, className }: PropsWithChildren<{ className?: string }>): ReactElement {
    return (
        <HStack
            align="center"
            className={cn(
                'box-border h-12 px-8 [grid-area:personlinje]',
                'border-b border-ax-border-neutral-strong bg-ax-bg-raised',
                'min-w-max whitespace-nowrap text-ax-text-neutral',
                '[&>span]:max-w-[200px] [&>svg]:mr-2',
                className,
            )}
        >
            {children}
        </HStack>
    );
}

function PersonHeaderContainer(): ReactElement | null {
    const { personPseudoId } = useParams<{ personPseudoId: string }>();
    const { isPending, isError, data: person } = useGetPerson(personPseudoId);
    const innholdLastes = useLasterInnholdIPersonlinja(personPseudoId);

    if (isPending) {
        return <PersonHeaderSkeleton />;
    }

    if (isError) {
        return <PersonHeaderError />;
    }

    if (innholdLastes) {
        return <PersonHeaderSkeleton />;
    }

    if (!person) {
        return null;
    }

    return <PersonHeaderWithContent person={person} />;
}

function PersonHeaderSkeleton(): ReactElement {
    return (
        <PersonHeaderFrame>
            <GenderIcon gender={ApiPersonKjønn.UKJENT} />
            <Skeleton variant="rectangle" width="200px" />
            <PersonHeaderSeparator />
            <Skeleton variant="rectangle" width="200px" />
            <PersonHeaderSeparator />
            <Skeleton variant="rectangle" width="200px" />
            <PersonHeaderSeparator />
            <Skeleton variant="rectangle" width="200px" />
            <HStack paddingInline="space-12 space-0" gap="space-12">
                <Skeleton variant="rectangle" width="6rem" />
            </HStack>
        </PersonHeaderFrame>
    );
}

function PersonHeaderError(): ReactElement {
    return (
        <PersonHeaderFrame className="bg-ax-bg-danger-soft">
            <BodyShort>Det oppstod en feil. Kan ikke vise personinformasjon.</BodyShort>
        </PersonHeaderFrame>
    );
}

export function PersonHeader(): ReactElement {
    return (
        <ErrorBoundary fallback={<PersonHeaderError />}>
            <PersonHeaderContainer />
        </ErrorBoundary>
    );
}

function useLasterInnholdIPersonlinja(personPseudoId: string): boolean {
    const enhet = useGetBehandlendeEnhetForPerson(personPseudoId);
    const krrStatus = useGetKrrRegistrertStatusForPerson(personPseudoId);
    const stans = useGetSaksbehandlerStans(personPseudoId);
    const saksbilde = useFetchPersonQuery();
    const bruker = useGetBruker();

    return enhet.isLoading || krrStatus.isLoading || stans.isLoading || saksbilde.loading || bruker.isLoading;
}

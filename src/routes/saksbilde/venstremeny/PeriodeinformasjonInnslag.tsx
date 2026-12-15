import { ReactElement } from 'react';

import { Alert, BodyShort, Box, Button, ExpansionCard, Heading, List } from '@navikt/ds-react';

import { Inntektsforholdnavn } from '@components/Inntektsforholdnavn';
import { InntektsforholdReferanse, inntektsforholdReferanseTilKey } from '@state/inntektsforhold/inntektsforhold';
import { useNavigerTilPeriode } from '@state/routing';
import { DateString } from '@typer/shared';
import { somNorskDato } from '@utils/date';

import styles from './Periodeinformasjon.module.scss';

export interface PeriodeinformasjonInnslag {
    inntektsforholdReferanse: InntektsforholdReferanse;
    perioder: {
        id: string;
        fom: DateString;
        tom: DateString;
    }[];
}

interface PeriodeinformasjonProps {
    tittel: string;
    periodeinformasjon: PeriodeinformasjonInnslag[];
    // Ny sidemeny viser bare tittelen til kortet åpnes
    somExpansionCard?: boolean;
}

export const Periodeinformasjon = ({
    tittel,
    periodeinformasjon,
    somExpansionCard = false,
}: PeriodeinformasjonProps): ReactElement | null => {
    if (somExpansionCard) {
        return (
            <ExpansionCard size="small" data-color="info" aria-label={tittel}>
                <ExpansionCard.Header>
                    <BodyShort as="h3" weight="semibold">
                        {tittel}
                    </BodyShort>
                </ExpansionCard.Header>
                <ExpansionCard.Content>
                    <Periodelister periodeinformasjon={periodeinformasjon} />
                </ExpansionCard.Content>
            </ExpansionCard>
        );
    }

    return (
        <Alert variant="info">
            <Box maxWidth="15rem">
                <Heading spacing size="xsmall" level="3" className={styles.tittel}>
                    {tittel}
                </Heading>
                <Periodelister periodeinformasjon={periodeinformasjon} />
            </Box>
        </Alert>
    );
};

function Periodelister({ periodeinformasjon }: { periodeinformasjon: PeriodeinformasjonInnslag[] }): ReactElement {
    const navigerTilPeriode = useNavigerTilPeriode();

    return (
        <>
            {periodeinformasjon.map((informasjon) => (
                <List key={inntektsforholdReferanseTilKey(informasjon.inntektsforholdReferanse)} as="ul">
                    {periodeinformasjon.length > 1 && (
                        <Inntektsforholdnavn
                            inntektsforholdReferanse={informasjon.inntektsforholdReferanse}
                            maxWidth="180px"
                        />
                    )}
                    {informasjon.perioder.map((periode) => (
                        <List.Item key={periode.id} className={styles.datoliste}>
                            <Button
                                className={styles.lenkeknapp}
                                variant="tertiary"
                                onClick={() => navigerTilPeriode(periode.id)}
                            >
                                {somNorskDato(periode.fom)} – {somNorskDato(periode.tom)}
                            </Button>
                        </List.Item>
                    ))}
                </List>
            ))}
        </>
    );
}

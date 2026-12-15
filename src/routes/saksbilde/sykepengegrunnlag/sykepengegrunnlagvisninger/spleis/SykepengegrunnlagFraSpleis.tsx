import { HTMLAttributes, ReactElement, useState } from 'react';

import { Box, HStack } from '@navikt/ds-react';

import {
    ApiArbeidsgiverinntekt,
    ApiBeregnetPeriode,
    ApiGhostPeriode,
    ApiSaksbildePerson,
    ApiVilkårsgrunnlagSpleisV2,
} from '@io/rest/generated/spesialist.schemas';
import { Inntekt } from '@saksbilde/sykepengegrunnlag/inntekt/Inntekt';
import { SykepengegrunnlagPanel } from '@saksbilde/sykepengegrunnlag/inntektsgrunnlagTable/SykepengegrunnlagPanel';
import { useNySidemeny } from '@state/toggles';
import { getActiveInntekt } from '@state/utils';

import styles from './SykepengegrunnlagFraSpleis.module.css';

interface SykepengegrunnlagFraSpleisProps extends HTMLAttributes<HTMLDivElement> {
    vilkårsgrunnlag: ApiVilkårsgrunnlagSpleisV2;
    organisasjonsnummer: string;
    person: ApiSaksbildePerson;
    periode: ApiBeregnetPeriode | ApiGhostPeriode;
}

export const SykepengegrunnlagFraSpleis = ({
    vilkårsgrunnlag,
    organisasjonsnummer,
    person,
    periode,
    ...rest
}: SykepengegrunnlagFraSpleisProps): ReactElement => {
    const [aktivInntektskilde, setAktivInntektskilde] = useState<ApiArbeidsgiverinntekt>(
        getActiveInntekt(vilkårsgrunnlag, organisasjonsnummer),
    );

    const nySidemeny = useNySidemeny();

    const sykepengegrunnlagPanel = (
        <SykepengegrunnlagPanel
            vilkårsgrunnlagId={vilkårsgrunnlag.id}
            inntekter={vilkårsgrunnlag.inntekter}
            periode={periode}
            avviksvurdering={vilkårsgrunnlag.avviksvurdering ?? null}
            sykepengegrunnlag={vilkårsgrunnlag.sykepengegrunnlag}
            setAktivInntektskilde={setAktivInntektskilde}
            aktivInntektskilde={aktivInntektskilde}
            sykepengegrunnlagsgrense={vilkårsgrunnlag.sykepengegrunnlagsgrense}
            skjønnsmessigFastsattÅrlig={vilkårsgrunnlag.skjonnsmessigFastsattAarlig}
            person={person}
            organisasjonsnummer={aktivInntektskilde.arbeidsgiver}
        />
    );
    const inntektspanel = <Inntekt person={person} inntekt={aktivInntektskilde} vilkårsgrunnlag={vilkårsgrunnlag} />;

    if (nySidemeny) {
        // Venstre side tar 64 % og inntektspanelet resten, helt ut til sidemenyen og helt ned
        return (
            <HStack wrap={false} className="@container min-h-full" {...rest}>
                <Box className="basis-[64%]">{sykepengegrunnlagPanel}</Box>
                {inntektspanel}
            </HStack>
        );
    }

    return (
        <HStack justify="start" wrap={false} {...rest}>
            {sykepengegrunnlagPanel}
            <span className={styles.strek} />
            {inntektspanel}
        </HStack>
    );
};

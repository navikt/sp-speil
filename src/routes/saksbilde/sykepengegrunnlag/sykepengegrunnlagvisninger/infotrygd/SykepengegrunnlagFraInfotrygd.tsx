import { ReactElement } from 'react';

import { Box, HStack } from '@navikt/ds-react';

import { Infotrygdvurdering } from '@components/Infotrygdvurdering';
import { ApiSaksbildePerson, ApiVilkårsgrunnlagInfotrygdV2 } from '@io/rest/generated/spesialist.schemas';
import { Inntekt } from '@saksbilde/sykepengegrunnlag/inntekt/Inntekt';
import { useNySidemeny } from '@state/toggles';
import { getActiveInntekt } from '@state/utils';

import { SykepengegrunnlagInfotrygd } from './SykepengegrunnlagInfotrygd';

import styles from './SykepengegrunnlagFraInfotrygd.module.css';

interface SykepengegrunnlagFraInfogtrygdProps {
    person: ApiSaksbildePerson;
    vilkårsgrunnlag: ApiVilkårsgrunnlagInfotrygdV2;
    organisasjonsnummer: string;
    navn: string;
}

export const SykepengegrunnlagFraInfogtrygd = ({
    person,
    vilkårsgrunnlag,
    organisasjonsnummer,
    navn,
}: SykepengegrunnlagFraInfogtrygdProps): ReactElement => {
    const inntekt = getActiveInntekt(vilkårsgrunnlag, organisasjonsnummer);
    const nySidemeny = useNySidemeny();

    if (nySidemeny) {
        return (
            <Infotrygdvurdering title="Sykepengegrunnlag satt i Infotrygd">
                <HStack wrap={false}>
                    <Box className="basis-[64%]">
                        <SykepengegrunnlagInfotrygd
                            vilkårsgrunnlag={vilkårsgrunnlag}
                            organisasjonsnummer={organisasjonsnummer}
                            arbeidsgivernavn={navn}
                        />
                    </Box>
                    <Inntekt person={person} inntekt={inntekt} vilkårsgrunnlag={vilkårsgrunnlag} />
                </HStack>
            </Infotrygdvurdering>
        );
    }

    return (
        <Infotrygdvurdering title="Sykepengegrunnlag satt i Infotrygd">
            <div className={styles.oversikt}>
                <SykepengegrunnlagInfotrygd
                    vilkårsgrunnlag={vilkårsgrunnlag}
                    organisasjonsnummer={organisasjonsnummer}
                    arbeidsgivernavn={navn}
                />
                <span className={styles.strek} />
                <Inntekt person={person} inntekt={inntekt} vilkårsgrunnlag={vilkårsgrunnlag} />
            </div>
        </Infotrygdvurdering>
    );
};

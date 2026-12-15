import { ReactElement } from 'react';

import { useErCoachFagkoordinatorEllerSupersaksbehandler } from '@hooks/brukerrolleHooks';
import { ApiPeriodetilstand, ApiSaksbildePerson, ApiUberegnetPeriode } from '@io/rest/generated/spesialist.schemas';
import { HarBeslutteroppgaver } from '@saksbilde/venstremeny/HarBeslutteroppgaver';
import { HarVurderbareVarsler } from '@saksbilde/venstremeny/HarVurderbareVarsler';
import { ForkastFraUberegnetButton } from '@saksbilde/venstremeny/utbetaling/ForkastFraUberegnetButton';
import { Inntektsforhold } from '@state/inntektsforhold/inntektsforhold';

import { PeriodeCard } from './PeriodeCard';

import styles from './Venstremeny.module.css';

interface VenstremenyUberegnetPeriodeProps {
    activePeriod: ApiUberegnetPeriode;
    inntektsforhold: Inntektsforhold;
    currentPerson: ApiSaksbildePerson;
}

export const VenstremenyUberegnetPeriode = (props: VenstremenyUberegnetPeriodeProps): ReactElement => (
    <section className={styles.Venstremeny}>
        <UberegnetPeriodeinnhold {...props} />
    </section>
);

interface UberegnetPeriodeinnholdProps extends VenstremenyUberegnetPeriodeProps {
    visPeriodeinfo?: boolean;
    visVurderbareVarsler?: boolean;
}

export function UberegnetPeriodeinnhold({
    activePeriod,
    inntektsforhold,
    currentPerson,
    visPeriodeinfo = true,
    visVurderbareVarsler = true,
}: UberegnetPeriodeinnholdProps): ReactElement {
    const erCoachFagkoordinatorEllerSupersaksbehandler = useErCoachFagkoordinatorEllerSupersaksbehandler();
    const skalViseForkastknapp =
        erCoachFagkoordinatorEllerSupersaksbehandler &&
        (
            [
                ApiPeriodetilstand.AvventerInntektsopplysninger,
                ApiPeriodetilstand.ForberederGodkjenning,
                ApiPeriodetilstand.ManglerInformasjon,
                ApiPeriodetilstand.VenterPaEnAnnenPeriode,
                ApiPeriodetilstand.IngenUtbetaling,
            ] as ApiPeriodetilstand[]
        ).includes(activePeriod.periodetilstand);
    return (
        <>
            <PeriodeCard.Uberegnet
                periode={activePeriod}
                inntektsforhold={inntektsforhold}
                visPeriodeinfo={visPeriodeinfo}
            />
            {visVurderbareVarsler && <HarVurderbareVarsler person={currentPerson} />}
            <HarBeslutteroppgaver person={currentPerson} />
            {skalViseForkastknapp && <ForkastFraUberegnetButton activePeriod={activePeriod} />}
        </>
    );
}

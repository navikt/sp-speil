import React, { ReactElement, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { Box, VStack } from '@navikt/ds-react';

import { OverstyringFormFields, lagOverstyringSchema } from '@form-schemas/overstyringSkjema';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    ApiBeregnetPeriode,
    ApiSaksbildePerson,
    ApiUberegnetPeriode,
    ApiUtbetalingstatus,
} from '@io/rest/generated/spesialist.schemas';
import { kanStrekkes } from '@saksbilde/historikk/mapping';
import { OverstyringToolBar } from '@saksbilde/utbetaling/OverstyringToolBar';
import { LeggTilDagerForm } from '@saksbilde/utbetaling/utbetalingstabell/LeggTilDagerForm';
import { Endringshandling, UtbetalingHeader } from '@saksbilde/utbetaling/utbetalingstabell/UtbetalingHeader';
import { ArbeidstidsvurderingForm } from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/ArbeidstidsvurderingForm';
import { harPeriodeDagerMedUnder20ProsentTotalGrad } from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/arbeidstidsvurdering';
import { useArbeidstidsvurdering } from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/useArbeidstidsvurdering';
import { EndreDagerForm } from '@saksbilde/utbetaling/utbetalingstabell/endringForm/EndreDagerForm';
import { GraderteAndreYtelserForm } from '@saksbilde/utbetaling/utbetalingstabell/endringForm/GraderteAndreYtelserForm';
import type { Dagendring } from '@saksbilde/utbetaling/utbetalingstabell/endringForm/types';
import { finnGraderteAndreYtelser, useGraderteAndreYtelser } from '@state/graderteAndreYtelser';
import { Inntektsforhold, finnAlleInntektsforhold, tilReferanse } from '@state/inntektsforhold/inntektsforhold';
import { Utbetalingstabelldag } from '@typer/utbetalingstabell';
import { cn } from '@utils/tw';
import { isBeregnetPeriode, isSelvstendigNaering } from '@utils/typeguards';

import { OppholdskravSkjema } from './OppholdskravSkjema';
import { MarkerAlleDagerCheckbox } from './utbetalingstabell/MarkerAlleDagerCheckbox';
import { OverstyringForm } from './utbetalingstabell/OverstyringForm';
import { RadmarkeringCheckbox } from './utbetalingstabell/RadmarkeringCheckbox';
import { Utbetalingstabell } from './utbetalingstabell/Utbetalingstabell';
import { useDagendringer } from './utbetalingstabell/useDagendringer';
import { useOverstyrDager } from './utbetalingstabell/useOverstyrDager';

interface OverstyrbarUtbetalingProps {
    person: ApiSaksbildePerson;
    inntektsforhold: Inntektsforhold;
    dager: Map<string, Utbetalingstabelldag>;
    periode: ApiBeregnetPeriode | ApiUberegnetPeriode;
}

export function OverstyrbarUtbetaling({
    person,
    inntektsforhold,
    dager,
    periode,
}: OverstyrbarUtbetalingProps): ReactElement {
    const aktuellPeriode = useRef(periode);

    const [endringshandling, setEndringshandling] = useState<Endringshandling | null>(null);
    const overstyrer = endringshandling !== null;
    const markererDager =
        endringshandling === 'Endre dagtype' ||
        endringshandling === 'Endre graderte ytelser' ||
        endringshandling === 'Vurder oppholdskrav';
    const fordelerGraderteYtelser = endringshandling === 'Endre graderte ytelser';
    const vurdererArbeidstid = endringshandling === 'Vurder arbeidstid';
    // Arbeidstiden vurderes i et eget skjema over tabellen, så tabellen skal se ut som vanlig
    const redigererTabellen = overstyrer && !vurdererArbeidstid;
    const lagrerDagendringer = redigererTabellen && endringshandling !== 'Vurder oppholdskrav';

    const arbeidstidsvurdering = useArbeidstidsvurdering(person, periode);
    const kanVurdereArbeidstid =
        !arbeidstidsvurdering.visesSomLesevisning &&
        harPeriodeDagerMedUnder20ProsentTotalGrad(
            periode,
            finnAlleInntektsforhold(person),
            periode.skjaeringstidspunkt,
        );

    const { postOverstyring, error, done } = useOverstyrDager();
    const graderteAndreYtelser = finnGraderteAndreYtelser(useGraderteAndreYtelser(), inntektsforhold);
    const lagredeGraderteDager = graderteAndreYtelser?.dager ?? [];

    const {
        markerteDager,
        setMarkerteDager,
        overstyrteDager,
        overstyrMarkerteDager,
        nyeDager,
        leggTilNyeDager,
        markerDag,
        markerDagerTil,
        slettSisteNyeDag,
        fjernNyeOgOverstyrteDager,
        fjernAlleDager,
    } = useDagendringer();

    if (aktuellPeriode.current.id !== periode.id) {
        setEndringshandling(null);
        aktuellPeriode.current = periode;
    }

    const alleDager = new Map<string, Utbetalingstabelldag>([...nyeDager, ...dager]);
    const alleOverstyrteDager = new Map<string, Utbetalingstabelldag>([...nyeDager, ...overstyrteDager]);

    const form = useForm<OverstyringFormFields>({
        mode: 'onBlur',
        shouldFocusError: false,
        resolver: zodResolver(
            // Hver fordeling har begrunnelsen til klyngen sin, så den felles begrunnelsen gjelder bare vanlige endringer
            lagOverstyringSchema(
                alleOverstyrteDager,
                alleDager,
                isSelvstendigNaering(inntektsforhold),
                !fordelerGraderteYtelser,
            ),
        ),
        defaultValues: { begrunnelse: '' },
    });

    const onSubmitOverstyring = (values: OverstyringFormFields) => {
        void postOverstyring(
            Array.from(alleDager.values()),
            Array.from(alleOverstyrteDager.values()),
            values.begrunnelse,
            periode,
            inntektsforhold,
            () => setEndringshandling(null),
        );
    };

    const avbryt = () => {
        fjernAlleDager();
        form.reset();
        setEndringshandling(null);
    };

    const toggleChecked = (dag: Utbetalingstabelldag) => (event: React.ChangeEvent<HTMLInputElement>) => {
        if ((event.nativeEvent as KeyboardEvent)?.shiftKey) {
            markerDagerTil(dag, alleDager, event.target.checked);
        } else {
            markerDag(dag, event.target.checked);
        }
    };

    const onSubmitEndring = (endring: Dagendring) => {
        overstyrMarkerteDager(endring, lagredeGraderteDager);
    };

    useEffect(() => {
        if (done) {
            fjernNyeOgOverstyrteDager();
            form.reset();
        }
    }, [done, fjernNyeOgOverstyrteDager, form]);

    const periodeFom = Array.from(alleDager.values())[0];
    if (periodeFom == undefined) return <></>;

    return (
        <VStack
            as="section"
            gap={vurdererArbeidstid ? 'space-36' : 'space-16'}
            paddingBlock={redigererTabellen ? 'space-16 space-64' : 'space-0 space-64'}
            className={cn(
                'relative h-full',
                redigererTabellen && 'h-max overflow-y-hidden bg-ax-bg-info-soft pr-8 pl-0',
            )}
            data-testid="utbetaling"
        >
            {!overstyrer && (
                <UtbetalingHeader
                    periodeErForkastet={
                        isBeregnetPeriode(periode) && periode.utbetaling.status === ApiUtbetalingstatus.FORKASTET
                    }
                    velgEndringshandling={setEndringshandling}
                    kanLeggeTilDager={kanStrekkes(periode, inntektsforhold)}
                    kanVurdereArbeidstid={kanVurdereArbeidstid}
                    inntektsforholdReferanse={tilReferanse(inntektsforhold)}
                />
            )}
            {vurdererArbeidstid && (
                <Box
                    paddingBlock="space-16 space-24"
                    paddingInline="space-0 space-32"
                    className="bg-ax-bg-info-soft inset-shadow-[3px_0px] inset-shadow-ax-border-accent-strong"
                >
                    <OverstyringToolBar tittel={endringshandling} avbryt={avbryt}>
                        <ArbeidstidsvurderingForm
                            person={person}
                            aktivPeriode={periode}
                            oppkuttedePerioder={arbeidstidsvurdering.oppkuttedePerioder}
                            overlappendeArbeidsgivere={arbeidstidsvurdering.overlappendeArbeidsgivere}
                            initierendeVedtaksperiodeId={periode.vedtaksperiodeId}
                            setVurdererArbeidstid={avbryt}
                            iDagoversikten
                        />
                    </OverstyringToolBar>
                </Box>
            )}
            <VStack
                gap="space-16"
                className={cn(
                    redigererTabellen && '-mt-4 pt-4 inset-shadow-[3px_0px] inset-shadow-ax-border-accent-strong',
                )}
            >
                {redigererTabellen && (
                    <OverstyringToolBar tittel={endringshandling} avbryt={avbryt}>
                        {endringshandling === 'Legg til dager' && (
                            <LeggTilDagerForm
                                onSubmitPølsestrekk={leggTilNyeDager}
                                periodeFom={periodeFom.dato}
                                erSelvstendig={isSelvstendigNaering(inntektsforhold)}
                            />
                        )}
                    </OverstyringToolBar>
                )}
                <VStack gap="space-32" className="relative mb-4 h-full">
                    <Utbetalingstabell
                        fom={periode.fom}
                        tom={periode.tom}
                        dager={alleDager}
                        lokaleOverstyringer={alleOverstyrteDager}
                        markerteDager={markerteDager}
                        overstyrer={redigererTabellen}
                        harRadmarkering={markererDager}
                        slettSisteNyeDag={slettSisteNyeDag}
                        person={person}
                        erSelvstendigNæring={isSelvstendigNaering(inntektsforhold)}
                        graderteAndreYtelser={graderteAndreYtelser}
                    />
                    {markererDager && (
                        <VStack className="absolute top-17 left-4">
                            <MarkerAlleDagerCheckbox
                                alleDager={alleDager}
                                markerteDager={markerteDager}
                                setMarkerteDager={setMarkerteDager}
                            />
                            {Array.from(alleDager.values()).map((dag, i) => (
                                <RadmarkeringCheckbox
                                    key={i}
                                    index={i}
                                    onChange={toggleChecked(dag)}
                                    checked={markerteDager.get(dag.dato) !== undefined}
                                />
                            ))}
                        </VStack>
                    )}
                    {endringshandling === 'Endre dagtype' && (
                        <EndreDagerForm
                            markerteDager={markerteDager}
                            onSubmitEndring={onSubmitEndring}
                            erSelvstendig={isSelvstendigNaering(inntektsforhold)}
                        />
                    )}
                    {endringshandling === 'Endre graderte ytelser' && markerteDager.size > 0 && (
                        <GraderteAndreYtelserForm
                            markerteDager={markerteDager}
                            overstyrteDager={overstyrteDager}
                            graderteAndreYtelser={graderteAndreYtelser}
                            onSubmitEndring={onSubmitEndring}
                        />
                    )}
                    {endringshandling === 'Vurder oppholdskrav' && (
                        <OppholdskravSkjema
                            behandlingId={periode.behandlingId}
                            markerteDager={markerteDager}
                            onLukk={avbryt}
                            onLagret={avbryt}
                        />
                    )}
                    {lagrerDagendringer && (
                        <FormProvider {...form}>
                            <form onSubmit={form.handleSubmit(onSubmitOverstyring)} autoComplete="off">
                                <OverstyringForm
                                    overstyrteDager={alleOverstyrteDager}
                                    error={error}
                                    toggleOverstyring={avbryt}
                                    fordelerGraderteYtelser={fordelerGraderteYtelser}
                                />
                            </form>
                        </FormProvider>
                    )}
                </VStack>
            </VStack>
        </VStack>
    );
}

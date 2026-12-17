import {
    ApiArbeidsgiver,
    ApiBeregnetPeriode,
    ApiMinimumSykdomsgradOverstyring,
    ApiSaksbildePerson,
} from '@io/rest/generated/spesialist.schemas';
import {
    byPeriodeEier,
    byTimestamp,
} from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/DelperiodeWrapper';
import {
    getOppkuttedePerioder,
    getOverlappendeArbeidsgivere,
    harPeriodeDagerMedUnder20ProsentTotalGrad,
} from '@saksbilde/utbetaling/utbetalingstabell/arbeidstidsvurdering/arbeidstidsvurdering';
import {
    finnAlleInntektsforhold,
    finnOverstyringerForAktivInntektsforhold,
} from '@state/inntektsforhold/inntektsforhold';
import { useOverstyringer } from '@state/overstyringer';
import { getOverlappendePerioder, overlapper } from '@state/selectors/period';
import { useHarBeslutteroppgaveForSkjæringstidspunkt } from '@state/totrinnsvurdering';
import { ActivePeriod, DatePeriod } from '@typer/shared';
import { isBeregnetPeriode, isMinimumSykdomsgradsoverstyring, isUberegnetPeriode } from '@utils/typeguards';

interface Arbeidstidsvurdering {
    overlappendeArbeidsgivere: ApiArbeidsgiver[];
    oppkuttedePerioder: DatePeriod[];
    minimumSykdomsgradsoverstyringer: ApiMinimumSykdomsgradOverstyring[];
    // Vurderingen vises som lesevisning når perioden er hos beslutter eller er vurdert i en annen vedtaksperiode
    visesSomLesevisning: boolean;
    kanVurdereArbeidstid: boolean;
}

export function useArbeidstidsvurdering(person: ApiSaksbildePerson, aktivPeriode: ActivePeriod): Arbeidstidsvurdering {
    const alleOverstyringer = useOverstyringer();
    const alleInntektsforhold = finnAlleInntektsforhold(person);
    const overlappendeArbeidsgivere = getOverlappendeArbeidsgivere(person, aktivPeriode);
    const oppkuttedePerioder =
        getOppkuttedePerioder(overlappendeArbeidsgivere, aktivPeriode)?.filter((it) =>
            harPeriodeDagerMedUnder20ProsentTotalGrad(it, alleInntektsforhold, aktivPeriode.skjaeringstidspunkt),
        ) ?? [];
    const minimumSykdomsgradsoverstyringer = finnOverstyringerForAktivInntektsforhold(
        alleOverstyringer,
        aktivPeriode,
        person,
    ).filter(isMinimumSykdomsgradsoverstyring);
    const harAlleDelperioderBlittVurdertSistIAndreVedtaksperioder: boolean =
        isBeregnetPeriode(aktivPeriode) &&
        (oppkuttedePerioder?.every((dp) => {
            const matchendePerioder = minimumSykdomsgradsoverstyringer
                .sort(byTimestamp)
                .map((overstyring) => ({
                    perioder: [
                        ...overstyring.minimumSykdomsgrad.perioderVurdertIkkeOk,
                        ...overstyring.minimumSykdomsgrad.perioderVurdertOk,
                    ],
                    initierendeVedtaksperiodeId: overstyring.minimumSykdomsgrad.initierendeVedtaksperiodeId,
                }))
                .find((overstyringperiode) =>
                    overstyringperiode.perioder.some((op) => dp.fom === op.fom && dp.tom === op.tom),
                )?.initierendeVedtaksperiodeId;
            if (matchendePerioder === undefined) {
                return false;
            }
            return matchendePerioder !== aktivPeriode.vedtaksperiodeId;
        }) ??
            false);
    const harPeriodeTilBeslutter = useHarBeslutteroppgaveForSkjæringstidspunkt(aktivPeriode.skjaeringstidspunkt);
    const overlappendePerioder = getOverlappendePerioder(person, aktivPeriode as ApiBeregnetPeriode);
    // bestemmende periode er den første/tidligste perioden som inneholder delperiode på person
    const erAktivperiodeBestemmendeForMinstEnDelperiode = oppkuttedePerioder?.some((dp) => {
        if (!isBeregnetPeriode(aktivPeriode) && !isUberegnetPeriode(aktivPeriode)) return;
        return (
            overlappendePerioder
                .filter((it) => overlapper(it)(dp))
                .sort(byPeriodeEier)
                .shift()?.vedtaksperiodeId === aktivPeriode.vedtaksperiodeId
        );
    });

    const visesSomLesevisning =
        harPeriodeTilBeslutter ||
        (harAlleDelperioderBlittVurdertSistIAndreVedtaksperioder && !erAktivperiodeBestemmendeForMinstEnDelperiode);

    return {
        overlappendeArbeidsgivere,
        oppkuttedePerioder,
        minimumSykdomsgradsoverstyringer,
        visesSomLesevisning,
        kanVurdereArbeidstid:
            !visesSomLesevisning &&
            harPeriodeDagerMedUnder20ProsentTotalGrad(
                aktivPeriode,
                alleInntektsforhold,
                aktivPeriode.skjaeringstidspunkt,
            ),
    };
}

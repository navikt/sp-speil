import mockRouter from 'next-router-mock';
import { Mock, vi } from 'vitest';

import {
    getGetAvviksvurderingForVilkarsgrunnlagQueryKey,
    useGetInfotrygdperioderForPerson,
} from '@io/rest/generated/personer/personer';
import { getHentRefusjonerQueryKey } from '@io/rest/generated/spleis/refusjon/refusjon';
import { getHentVilkarsgrunnlagQueryKey } from '@io/rest/generated/spleis/vilkarsgrunnlag/vilkarsgrunnlag';
import { useGetTilkomneInntektskilderForPerson } from '@io/rest/generated/tilkomne-inntekter/tilkomne-inntekter';
import { refetchPersondata, useFetchPersonQuery } from '@state/person';
import { QueryClient, QueryKey } from '@tanstack/react-query';
import { renderHook } from '@test-utils';

vi.mock('@io/rest/generated/personer/personer', async (importOriginal) => {
    function ferdig() {
        return { isLoading: false, data: {}, error: null };
    }
    return {
        ...(await importOriginal<typeof import('@io/rest/generated/personer/personer')>()),
        useGetSaksbildeForPerson: ferdig,
        useGetAktivOppgaveForPerson: ferdig,
        useGetTotrinnsvurderingForPerson: ferdig,
        useGetTildelingForPerson: ferdig,
        useGetPaVentForPerson: ferdig,
        useGetArbeidsforholdForPerson: ferdig,
        useGetOverstyringerForPerson: ferdig,
        useGetInfotrygdperioderForPerson: vi.fn(),
    };
});
vi.mock('@io/rest/generated/tilkomne-inntekter/tilkomne-inntekter', () => ({
    useGetTilkomneInntektskilderForPerson: vi.fn(),
}));

const personPseudoId = 'f4fa2a9d-c41f-4ec0-85ca-4550dcab0321';

describe('useFetchPersonQuery', () => {
    beforeEach(() => mockRouter.setCurrentUrl(`/person/${personPseudoId}`));

    it('laster til Infotrygd-perioder og tilkomne inntekter er hentet', () => {
        (useGetInfotrygdperioderForPerson as Mock).mockReturnValue({ isLoading: true });
        (useGetTilkomneInntektskilderForPerson as Mock).mockReturnValue({ isLoading: false, data: [] });
        expect(renderHook(() => useFetchPersonQuery()).result.current.loading).toBe(true);

        (useGetInfotrygdperioderForPerson as Mock).mockReturnValue({ isLoading: false, data: [] });
        (useGetTilkomneInntektskilderForPerson as Mock).mockReturnValue({ isLoading: true });
        expect(renderHook(() => useFetchPersonQuery()).result.current.loading).toBe(true);

        (useGetTilkomneInntektskilderForPerson as Mock).mockReturnValue({ isLoading: false, data: [] });
        expect(renderHook(() => useFetchPersonQuery()).result.current.loading).toBe(false);
    });

    it('viser saksbildet selv om Infotrygd-perioder eller tilkomne inntekter ikke kan hentes', () => {
        (useGetInfotrygdperioderForPerson as Mock).mockReturnValue({ isLoading: false, error: new Error('Infotrygd') });
        (useGetTilkomneInntektskilderForPerson as Mock).mockReturnValue({
            isLoading: false,
            error: new Error('Tilkommen'),
        });

        const { result } = renderHook(() => useFetchPersonQuery());

        expect(result.current.error).toBeNull();
        expect(result.current.data).toEqual({});
    });
});

describe('refetchPersondata', () => {
    it('henter refusjonene og manglende avviksvurderinger på nytt, men ikke vilkårsgrunnlaget fra spleis', async () => {
        const queryClient = new QueryClient();
        const refusjoner = await iCachen(queryClient, getHentRefusjonerQueryKey(personPseudoId, '2026-01-01'), []);
        const manglendeAvviksvurdering = await iCachen(
            queryClient,
            getGetAvviksvurderingForVilkarsgrunnlagQueryKey(personPseudoId, 'c5f6e9a4-0000-0000-0000-000000000001'),
            { avviksvurdering: null },
        );
        const avviksvurdering = await iCachen(
            queryClient,
            getGetAvviksvurderingForVilkarsgrunnlagQueryKey(personPseudoId, 'c5f6e9a4-0000-0000-0000-000000000002'),
            { avviksvurdering: { avviksprosent: '4.0' } },
        );
        const vilkårsgrunnlag = await iCachen(
            queryClient,
            getHentVilkarsgrunnlagQueryKey(personPseudoId, 'c5f6e9a4-0000-0000-0000-000000000001'),
            {},
        );

        await refetchPersondata(queryClient, personPseudoId);

        expect(refusjoner).toHaveBeenCalledTimes(2);
        expect(manglendeAvviksvurdering).toHaveBeenCalledTimes(2);
        expect(avviksvurdering).toHaveBeenCalledTimes(1);
        expect(vilkårsgrunnlag).toHaveBeenCalledTimes(1);
    });
});

async function iCachen(queryClient: QueryClient, queryKey: QueryKey, data: unknown) {
    const queryFn = vi.fn().mockResolvedValue(data);
    await queryClient.fetchQuery({ queryKey, queryFn });
    return queryFn;
}

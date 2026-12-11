import type { WritableAtom } from 'jotai';
import { useAtom, useAtomValue } from 'jotai';
import type { SetStateAction } from 'react';

import { erUtvikling } from '@/env';
import { useMounted } from '@hooks/useMounted';
import { atomWithLocalStorage, atomWithSessionStorage } from '@state/jotai';

export type ToggleState = {
    kanBeslutteEgne: boolean;
    kanVurdereOppholdskrav: boolean;
    utviklersnacks: boolean;
    kanOverstyreAlleMedlemskapsstatuser: boolean;
    nyttVarseldesign: boolean;
    nyttSaksbildeoppsett: boolean;
    nySidemeny: boolean;
};

type SessionToggleState = Omit<ToggleState, 'utviklersnacks'>;

const defaultToggleState: SessionToggleState = {
    kanBeslutteEgne: false,
    kanVurdereOppholdskrav: false,
    kanOverstyreAlleMedlemskapsstatuser: false,
    nyttVarseldesign: false,
    nyttSaksbildeoppsett: false,
    nySidemeny: false,
};

const toggleState = atomWithSessionStorage<SessionToggleState>('toggleState', defaultToggleState);

const utviklersnacksState = atomWithLocalStorage<boolean>('utviklersnacks', false);

export function hydrateToggleState(): [
    WritableAtom<SessionToggleState, [SetStateAction<SessionToggleState>], void>,
    SessionToggleState,
] {
    const sessionStorageState = sessionStorage.getItem('toggleState');

    return [
        toggleState,
        sessionStorageState && erUtvikling
            ? { ...defaultToggleState, ...JSON.parse(sessionStorageState) }
            : { ...defaultToggleState },
    ];
}

export const useToggle = (): { value: ToggleState; toggle: (property: keyof ToggleState) => () => void } => {
    const [toggleStateValue, setToggleState] = useAtom(toggleState);
    const [utviklersnacks, setUtviklersnacks] = useAtom(utviklersnacksState);

    return {
        value: { ...toggleStateValue, utviklersnacks },
        toggle: (property: keyof ToggleState) => () => {
            if (property === 'utviklersnacks') {
                setUtviklersnacks((prev) => !prev);
                return;
            }
            setToggleState((prevState) => ({
                ...prevState,
                [property]: !prevState[property],
            }));
        },
    };
};

export const useKanBeslutteEgneOppgaver = (): boolean => useAtomValue(toggleState).kanBeslutteEgne;

export const useKanOverstyreAlleMedlemskapsstatuser = (): boolean =>
    useAtomValue(toggleState).kanOverstyreAlleMedlemskapsstatuser && erUtvikling;

// Bare i dev til skissene for § 8-9 er klare og sp-avslagsdager er i drift i prod (navikt/sas-issues#98)
export const useKanVurdereOppholdskrav = (): boolean => useAtomValue(toggleState).kanVurdereOppholdskrav && erUtvikling;

export function useNyttVarseldesign(): boolean {
    return useAtomValue(toggleState).nyttVarseldesign && erUtvikling;
}

export function useNyttSaksbildeoppsett(): boolean {
    return useAtomValue(toggleState).nyttSaksbildeoppsett && erUtvikling;
}

// Bygger på tabgruppene i nytt saksbildeoppsett, så den virker bare når begge er på.
// Serveren kjenner ikke togglene i sessionStorage og rendrer venstremenyen. Sidemenyen venter derfor
// til etter hydrering, ellers forkaster React server-HTML-en og klientrendrer hele siden.
export function useNySidemeny(): boolean {
    const { nyttSaksbildeoppsett, nySidemeny } = useAtomValue(toggleState);
    const mounted = useMounted();
    return mounted && nyttSaksbildeoppsett && nySidemeny && erUtvikling;
}

export const useUtviklersnacks = (): boolean => useAtomValue(utviklersnacksState);

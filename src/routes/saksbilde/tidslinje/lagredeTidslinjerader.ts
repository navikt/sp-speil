import { useAtomValue, useSetAtom } from 'jotai';
import { RefObject, useEffect } from 'react';

import { atomWithSessionStorage } from '@state/jotai';

const tidslinjeraderAtom = atomWithSessionStorage<Record<string, number>>('tidslinjerader', {});

// Skjelettet tegnes med like mange rader som tidslinja hadde sist personen ble vist, så den ikke hopper når personen lastes på nytt
export function useLagredeTidslinjerader(personPseudoId: string): number | null {
    return useAtomValue(tidslinjeraderAtom)[personPseudoId] ?? null;
}

export function useLagreTidslinjerader(personPseudoId: string, tidslinje: RefObject<HTMLElement | null>) {
    const setTidslinjerader = useSetAtom(tidslinjeraderAtom);

    useEffect(() => {
        const rader = tidslinje.current?.querySelectorAll('[data-tidslinjerad]').length ?? 0;
        setTidslinjerader((lagrede) =>
            lagrede[personPseudoId] === rader ? lagrede : { ...lagrede, [personPseudoId]: rader },
        );
    });
}

'use client';

import { PropsWithChildren, ReactElement } from 'react';

import { useMounted } from '@hooks/useMounted';
import { VenterPåEndringProvider } from '@saksbilde/VenterPåEndringContext';
import { Tidslinje } from '@saksbilde/tidslinje/Tidslinje';

export default function Layout({ children }: PropsWithChildren): ReactElement {
    const mounted = useMounted();

    // Skjelettet for tidslinja får høyden fra sessionStorage, som serveren ikke kan lese
    if (!mounted) return <div className="contents" />;

    return (
        <div className="contents">
            <Tidslinje />
            <VenterPåEndringProvider>{children}</VenterPåEndringProvider>
        </div>
    );
}

import { Provider, createStore } from 'jotai';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { Begrep } from '@components/begrep/Begrep';
import { hydrateToggleState } from '@state/toggles';
import { within } from '@test-utils';

describe('useBegrepsforklaringer', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        sessionStorage.clear();
    });

    it('viser Lookup etter hydrering når bryteren er lagret som på', async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const begrep = <Begrep>Syk (Nav)</Begrep>;
        const html = renderToString(<Provider store={createStore()}>{begrep}</Provider>);

        sessionStorage.setItem('toggleState', JSON.stringify({ begrepsforklaringer: true }));
        const klientStore = createStore();
        klientStore.set(...hydrateToggleState());
        const container = document.createElement('div');
        container.innerHTML = html;
        const onRecoverableError = vi.fn();

        const root = await act(async () =>
            hydrateRoot(container, <Provider store={klientStore}>{begrep}</Provider>, { onRecoverableError }),
        );

        try {
            expect(html).toBe('Syk (Nav)');
            expect(onRecoverableError).not.toHaveBeenCalled();
            expect(within(container).getByRole('button', { name: 'Syk (Nav)' })).toHaveTextContent('Syk (Nav)');
        } finally {
            await act(async () => root.unmount());
        }
    });
});

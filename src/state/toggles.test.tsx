import { Provider, createStore } from 'jotai';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { hydrateToggleState, useNySidemeny } from '@state/toggles';

function Meny() {
    return useNySidemeny() ? 'Sidemeny' : 'Venstremeny';
}

describe('useNySidemeny', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        sessionStorage.clear();
    });

    it('rendrer venstremenyen ved hydrering og sidemenyen etterpå når togglen er på', async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        // Serveren kjenner ikke sessionStorage og rendrer med standardverdiene
        const html = renderToString(
            <Provider store={createStore()}>
                <Meny />
            </Provider>,
        );

        sessionStorage.setItem('toggleState', JSON.stringify({ nyttSaksbildeoppsett: true, nySidemeny: true }));
        const klientStore = createStore();
        klientStore.set(...hydrateToggleState());
        const container = document.createElement('div');
        container.innerHTML = html;
        const onRecoverableError = vi.fn();

        await act(async () => {
            hydrateRoot(
                container,
                <Provider store={klientStore}>
                    <Meny />
                </Provider>,
                { onRecoverableError },
            );
        });

        expect(html).toBe('Venstremeny');
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(container.textContent).toBe('Sidemeny');
    });
});

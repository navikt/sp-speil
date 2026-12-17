import { Mock } from 'vitest';

import {
    useGetBehandlendeEnhetForPerson,
    useGetKrrRegistrertStatusForPerson,
    useGetPerson,
    useGetSaksbehandlerStans,
} from '@io/rest/generated/personer/personer';
import { useGetBruker } from '@io/rest/generated/saksbehandlere/saksbehandlere';
import {
    ApiKrrRegistrertStatus,
    ApiPerson,
    ApiPersonAdressebeskyttelse,
    ApiPersonKjønn,
} from '@io/rest/generated/spesialist.schemas';
import { useFetchPersonQuery } from '@state/person';
import { render, screen } from '@test-utils';

import { PersonHeader } from './PersonHeader';

vi.mock('@io/rest/generated/personer/personer');
vi.mock('@io/rest/generated/saksbehandlere/saksbehandlere');
vi.mock('@state/person');

const enApiPerson: ApiPerson = {
    identitetsnummer: '12345678910',
    andreIdentitetsnumre: [],
    aktørId: '123456789',
    fornavn: 'KORNELIUS',
    mellomnavn: 'SA',
    etternavn: 'KVAKK',
    fødselsdato: '1986-02-06',
    dødsdato: null,
    kjønn: ApiPersonKjønn.MANN,
    adressebeskyttelse: ApiPersonAdressebeskyttelse.UGRADERT,
    fullmakt: null,
};

describe('PersonHeader', () => {
    it('viser personlinja uten skjeletter når alt er hentet', () => {
        mockAltHentet();

        const { container } = render(<PersonHeader />);

        expect(screen.getByText('Kornelius Sa Kvakk', { exact: false })).toBeVisible();
        expect(screen.getByText('1234 - Nav Andeby')).toBeVisible();
        expect(screen.getByText('Reservert KRR')).toBeVisible();
        expect(skjeletter(container)).toHaveLength(0);
    });

    it('beholder personlinja mens dataene hentes på nytt', () => {
        mockAltHentet();
        (useGetBehandlendeEnhetForPerson as Mock).mockReturnValue({
            isLoading: false,
            isFetching: true,
            data: { enhetNr: '1234', navn: 'Nav Andeby', type: 'LOKAL' },
        });

        const { container } = render(<PersonHeader />);

        expect(screen.getByText('1234 - Nav Andeby')).toBeVisible();
        expect(skjeletter(container)).toHaveLength(0);
    });

    it('viser personlinja med feiltekst når behandlende enhet og KRR-status feiler', () => {
        mockAltHentet();
        (useGetBehandlendeEnhetForPerson as Mock).mockReturnValue({ isLoading: false, isError: true });
        (useGetKrrRegistrertStatusForPerson as Mock).mockReturnValue({ isLoading: false, isError: true });

        render(<PersonHeader />);

        expect(screen.getByText('Kornelius Sa Kvakk', { exact: false })).toBeVisible();
        expect(screen.getByText('Ukjent enhet')).toBeVisible();
        expect(screen.getByText('Status KRR utilgjengelig')).toBeVisible();
    });

    it('viser personlinja uten stans-taggen når spørringen om stans feiler', () => {
        mockAltHentet();
        (useGetSaksbehandlerStans as Mock).mockReturnValue({ isLoading: false, isError: true });

        render(<PersonHeader />);

        expect(screen.getByText('Kornelius Sa Kvakk', { exact: false })).toBeVisible();
        expect(screen.queryByText(/Automatisk behandling stanset/)).not.toBeInTheDocument();
    });

    it('viser feilmeldingen med en gang når personen ikke kan hentes', () => {
        mockAltHentet();
        (useGetPerson as Mock).mockReturnValue({ isPending: false, isError: true });
        (useGetBehandlendeEnhetForPerson as Mock).mockReturnValue({ isLoading: true });

        render(<PersonHeader />);

        expect(screen.getByText('Det oppstod en feil. Kan ikke vise personinformasjon.')).toBeVisible();
    });

    it.each([
        ['behandlende enhet', () => (useGetBehandlendeEnhetForPerson as Mock).mockReturnValue({ isLoading: true })],
        ['status fra KRR', () => (useGetKrrRegistrertStatusForPerson as Mock).mockReturnValue({ isLoading: true })],
        [
            'stans av automatisk behandling',
            () => (useGetSaksbehandlerStans as Mock).mockReturnValue({ isLoading: true }),
        ],
        ['saksbildet', () => (useFetchPersonQuery as Mock).mockReturnValue({ loading: true })],
        ['saksbehandleren', () => (useGetBruker as Mock).mockReturnValue({ isLoading: true })],
    ])('viser bare skjelettet mens %s lastes', (_, lasterFortsatt) => {
        mockAltHentet();
        lasterFortsatt();

        const { container } = render(<PersonHeader />);

        forventBareSkjelett(container);
    });
});

function forventBareSkjelett(container: HTMLElement) {
    expect(skjeletter(container).length).toBeGreaterThan(0);
    expect(screen.queryByText('Kornelius Sa Kvakk', { exact: false })).not.toBeInTheDocument();
    expect(screen.queryByText('Reservert KRR')).not.toBeInTheDocument();
}

function skjeletter(container: HTMLElement) {
    return container.querySelectorAll('.aksel-skeleton');
}

function mockAltHentet() {
    (useGetPerson as Mock).mockReturnValue({ isPending: false, isError: false, data: enApiPerson });
    (useGetBehandlendeEnhetForPerson as Mock).mockReturnValue({
        isLoading: false,
        data: { enhetNr: '1234', navn: 'Nav Andeby', type: 'LOKAL' },
    });
    (useGetKrrRegistrertStatusForPerson as Mock).mockReturnValue({
        isLoading: false,
        data: ApiKrrRegistrertStatus.RESERVERT_MOT_DIGITAL_KOMMUNIKASJON_ELLER_VARSLING,
    });
    (useGetSaksbehandlerStans as Mock).mockReturnValue({ isLoading: false, data: { erStanset: false } });
    (useFetchPersonQuery as Mock).mockReturnValue({ loading: false, data: undefined });
    (useGetBruker as Mock).mockReturnValue({ isLoading: false, data: undefined });
}

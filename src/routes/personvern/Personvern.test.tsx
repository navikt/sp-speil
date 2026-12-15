import mockRouter from 'next-router-mock';

import { axe } from '@/test/axe';
import { render, screen } from '@test-utils';

import { Personvern } from './Personvern';

describe('Personvern', () => {
    it('lenker tilbake til siden saksbehandleren kom fra', () => {
        mockRouter.setCurrentUrl('/personvern?fra=%2Fperson%2Fabc%2Fdagoversikt');

        render(<Personvern />);

        expect(screen.getByRole('link', { name: 'Tilbake' })).toHaveAttribute('href', '/person/abc/dagoversikt');
    });

    it.each([
        '',
        '?fra=%2F%2Fevil.example',
        '?fra=%2F%5Cevil.example',
        '?fra=https%3A%2F%2Fevil.example',
        '?fra=person',
    ])('lenker til oppgavelista når fra mangler eller ikke er en sti i Speil (%s)', (query) => {
        mockRouter.setCurrentUrl(`/personvern${query}`);

        render(<Personvern />);

        expect(screen.getByRole('link', { name: 'Til oppgavelista' })).toHaveAttribute('href', '/');
    });

    it('viser alle delene av siden', () => {
        mockRouter.setCurrentUrl('/personvern');

        render(<Personvern />);

        expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
            'Innblikk i Speil',
        ]);
        expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
            'Hva vi samler inn',
            'Slik kjenner Innblikk deg igjen',
        ]);
    });

    it('viser til personvernerklæringen for ansatte for resten av personvernet', () => {
        mockRouter.setCurrentUrl('/personvern');

        render(<Personvern />);

        expect(
            screen.getByRole('link', { name: 'personvernerklæringen for ansatte i Arbeids- og velferdsetaten' }),
        ).toHaveAttribute(
            'href',
            'https://navno.sharepoint.com/sites/intranett-hr/SitePages/Personvernerkl%C3%A6ring.aspx',
        );
    });

    it('rendrer uten violations', async () => {
        mockRouter.setCurrentUrl('/personvern');

        const { container } = render(<Personvern />);

        expect((await axe(container)).violations).toEqual([]);
    });
});

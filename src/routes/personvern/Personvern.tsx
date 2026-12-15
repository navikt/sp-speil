'use client';

import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ReactElement } from 'react';

import { ArrowLeftIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Button, Heading, Link, List, Page, VStack } from '@navikt/ds-react';

export function Personvern(): ReactElement {
    const fra = gyldigFra(useSearchParams().get('fra'));

    return (
        <main>
            <Box background="brand-blue-soft" paddingBlock="space-32">
                <Page.Block width="text" gutters>
                    <VStack gap="space-16">
                        <Button
                            as={NextLink}
                            href={fra ?? '/'}
                            role="link"
                            variant="tertiary"
                            icon={<ArrowLeftIcon aria-hidden />}
                            className="self-start"
                        >
                            {fra ? 'Tilbake' : 'Til oppgavelista'}
                        </Button>
                        <Heading level="1" size="xlarge">
                            Personvern
                        </Heading>
                    </VStack>
                </Page.Block>
            </Box>

            <Page.Block width="text" gutters>
                <VStack gap="space-48" paddingBlock="space-48">
                    <BodyLong>
                        Hvordan Nav behandler personopplysninger om deg som ansatt, og hvilke rettigheter du har, står i{' '}
                        <Link
                            href="https://navno.sharepoint.com/sites/intranett-hr/SitePages/Personvernerkl%C3%A6ring.aspx"
                            target="_blank"
                        >
                            personvernerklæringen for ansatte i Arbeids- og velferdsetaten
                        </Link>
                        .
                    </BodyLong>

                    <VStack as="section" gap="space-16">
                        <Heading level="2" size="large">
                            Innblikk i Speil
                        </Heading>

                        <BodyLong>
                            Innblikk er analyseverktøyet til Team ResearchOps i Nav. Speil sender hendelser til Innblikk
                            når du bruker Speil, for eksempel når du åpner en person eller fatter et vedtak. Vi gjør det
                            bare for saksbehandlere med skrivetilgang.
                        </BodyLong>
                        <BodyLong>
                            Vi bruker hendelsene til å gjøre Speil og saksbehandlingen bedre. Vi ser for eksempel hvor
                            saksbehandlere finner personene de behandler, hvor lang tid de ulike stegene tar, og hvilke
                            skjemaer som gir flest valideringsfeil. Vi bruker dem ikke til å måle eller vurdere
                            enkeltpersoner.
                        </BodyLong>
                    </VStack>

                    <VStack as="section" gap="space-8">
                        <Heading level="3" size="medium">
                            Hva vi samler inn
                        </Heading>

                        <BodyLong>Speil sender bare navngitte hendelser med faste verdier, for eksempel:</BodyLong>
                        <List>
                            <List.Item>«person åpnet», med hvor du fant personen, for eksempel oppgavelista</List.Item>
                            <List.Item>
                                «vedtak fattet», med om du fattet vedtaket som beslutter, om det er en revurdering, hvem
                                som får utbetalingen, og om det finnes en individuell begrunnelse
                            </List.Item>
                            <List.Item>
                                «skjema validering feilet», med navnet på skjemaet og feltene som hadde feil
                            </List.Item>
                            <List.Item>sidene du besøker i Speil</List.Item>
                        </List>
                        <BodyLong>
                            Vi sender aldri fritekst, fødselsnummer, navn eller Nav-ident. Skriver du en begrunnelse
                            eller kommentar, sender vi bare at den finnes, ikke teksten.
                        </BodyLong>
                    </VStack>

                    <VStack as="section" gap="space-8">
                        <Heading level="3" size="medium">
                            Slik kjenner Innblikk deg igjen
                        </Heading>

                        <BodyLong>
                            Innblikk får ikke vite Nav-identen din. Speil sender en kode i stedet. Ingen kan finne
                            Nav-identen din ut fra koden uten en hemmelig nøkkel som bare Speil har.
                        </BodyLong>
                        <BodyLong>
                            Du får en ny kode hver dag. Da kan vi telle hvor mange saksbehandlere som bruker Speil hver
                            dag, men ikke koble det du gjør én dag, med det du gjør dagen etter.
                        </BodyLong>
                        <BodyLong>
                            Innblikk lagrer ikke IP-adressen din, men bruker den til å se hvilke hendelser som hører til
                            samme besøk.
                        </BodyLong>
                    </VStack>
                </VStack>
            </Page.Block>
        </main>
    );
}

// Bare stier i Speil, så lenken ikke kan sende saksbehandleren til et annet nettsted.
function gyldigFra(fra: string | null): string | null {
    return fra && /^\/(?![/\\])/.test(fra) ? fra : null;
}

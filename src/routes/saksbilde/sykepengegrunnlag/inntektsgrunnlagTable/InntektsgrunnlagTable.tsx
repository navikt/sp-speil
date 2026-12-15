import { Dispatch, ReactElement, SetStateAction } from 'react';

import { BodyShort, Detail, Table } from '@navikt/ds-react';

import { ApiArbeidsgiverinntekt, ApiSaksbildePerson } from '@io/rest/generated/spesialist.schemas';
import { useNySidemeny } from '@state/toggles';
import { somPenger } from '@utils/locale';
import { cn } from '@utils/tw';

import { Inntektssammenligning } from './Inntektssammenligning';
import { Fyllcelle, TableCell } from './TableCell';

import styles from './SykepengegrunnlagPanel.module.css';

interface InntektsgrunnlagTableProps {
    person: ApiSaksbildePerson;
    inntekter: ApiArbeidsgiverinntekt[];
    aktivInntektskilde: ApiArbeidsgiverinntekt;
    setAktivInntektskilde: Dispatch<SetStateAction<ApiArbeidsgiverinntekt>>;
    omregnetÅrsinntekt?: number | null;
    sammenligningsgrunnlag?: number | null;
    skjønnsmessigFastsattÅrlig?: number | null;
}

export const InntektsgrunnlagTable = ({
    person,
    inntekter,
    aktivInntektskilde,
    setAktivInntektskilde,
    omregnetÅrsinntekt,
    sammenligningsgrunnlag,
    skjønnsmessigFastsattÅrlig,
}: InntektsgrunnlagTableProps) => {
    const nySidemeny = useNySidemeny();
    return (
        // Med ny sidemeny går tabellen helt bort til inntektspanelet og dekker kanten, så valgt rad flyter over i panelet
        <Table className={cn(styles.Table, nySidemeny && 'relative w-[calc(100%+3px)]! [--fixed-column-width:31%]')}>
            <InntektsgrunnlagTableHeader />
            <Table.Body className={styles.InntektsgrunnlagTableBody}>
                {inntekter.map((inntekt, index) => (
                    <Inntektssammenligning
                        key={index}
                        person={person}
                        organisasjonsnummer={inntekt.arbeidsgiver}
                        omregnetÅrsinntekt={inntekt.omregnetArsinntekt}
                        skjønnsmessigFastsatt={inntekt.skjonnsmessigFastsatt}
                        sammenligningsgrunnlag={inntekt.sammenligningsgrunnlag}
                        arbeidsforholdErDeaktivert={inntekt.deaktivert}
                        erGjeldende={aktivInntektskilde.arbeidsgiver == inntekt.arbeidsgiver}
                        onSetAktivInntektskilde={() => setAktivInntektskilde(inntekt)}
                    />
                ))}
            </Table.Body>
            <tfoot>
                <Table.Row>
                    <Table.DataCell>
                        <BodyShort weight="semibold">Total</BodyShort>
                    </Table.DataCell>
                    <TableCell content={<BodyShort weight="semibold">{somPenger(omregnetÅrsinntekt)}</BodyShort>} />
                    <TableCell content={<BodyShort weight="semibold">{somPenger(sammenligningsgrunnlag)}</BodyShort>} />
                    <TableCell
                        content={<BodyShort weight="semibold">{somPenger(skjønnsmessigFastsattÅrlig)}</BodyShort>}
                    />
                    <Fyllcelle />
                </Table.Row>
            </tfoot>
        </Table>
    );
};

export function InntektsgrunnlagTableHeader(): ReactElement {
    return (
        <Table.Header>
            <Table.Row>
                <HeaderCellBold />
                <HeaderCellBold text="Inntektsgrunnlag" />
                <HeaderCellBold text="Sammenligningsgrunnlag" />
                <HeaderCellBold text="Skjønnsfastsatt" />
                <Fyllcelle />
            </Table.Row>
            <Table.Row>
                <HeaderCellText text="Inntektskilde" />
                <HeaderCellText text="Omregnet årsinntekt" />
                <HeaderCellText text="Rapportert årsinntekt" />
                <HeaderCellText text="Sykepengegrunnlag" />
                <Fyllcelle />
            </Table.Row>
        </Table.Header>
    );
}

interface HeaderCellBoldProps {
    text?: string;
}

const HeaderCellBold = ({ text = undefined }: HeaderCellBoldProps) =>
    text === undefined ? (
        <Table.HeaderCell />
    ) : (
        <Table.HeaderCell>
            {/* Ved smal visning (ny sidemeny) kan kolonnen krympe til tallene, og teksten trunkeres */}
            <div className="grid grid-cols-[minmax(0,max-content)] @min-[76rem]:block">
                <BodyShort weight="semibold" truncate title={text}>
                    {text}
                </BodyShort>
            </div>
        </Table.HeaderCell>
    );

interface HeaderCellTextProps {
    text: string;
}

const HeaderCellText = ({ text }: HeaderCellTextProps) => (
    <Table.HeaderCell>
        <Detail textColor="subtle">{text}</Detail>
    </Table.HeaderCell>
);

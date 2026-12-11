import { ReactElement, ReactNode } from 'react';

import { Table } from '@navikt/ds-react';

import { useNySidemeny } from '@state/toggles';

import { TableCellWrapper } from './TableCellWrapper';

interface TabelCellProps {
    content: ReactNode;
    ikon?: ReactNode;
}

export const TableCell = ({ content, ikon }: TabelCellProps) => (
    <Table.DataCell>
        <TableCellWrapper content={content} ikon={ikon} />
    </Table.DataCell>
);

// Tom celle som tar restbredden med ny sidemeny, så kolonnene beholder bredden sin
export function Fyllcelle(): ReactElement | null {
    const nySidemeny = useNySidemeny();
    return nySidemeny ? <td aria-hidden className="w-full" /> : null;
}

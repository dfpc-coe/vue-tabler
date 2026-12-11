export type CSVValue = string | number | boolean;

export type CSVDelimiter = ',' | '\t' | ';';

/** Tabs win as cells pasted from a spreadsheet hold bare commas */
export function detectDelimiter(text: string): CSVDelimiter {
    const first = text.trimStart().split('\n')[0];

    if (first.includes('\t')) return '\t';
    if (first.includes(',')) return ',';
    return first.includes(';') ? ';' : ',';
}

/** RFC 4180 records - quoted cells keep delimiters, newlines & "" escaped quotes, bare cells are trimmed */
export function parseCSV(text: string, delimiter: string = detectDelimiter(text)): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;
    let wasQuoted = false;

    const endCell = () => {
        row.push(wasQuoted ? cell : cell.trim());
        cell = '';
        wasQuoted = false;
    };

    const endRow = () => {
        endCell();
        if (row.some((value) => value.length)) rows.push(row);
        row = [];
    };

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (quoted) {
            if (char !== '"') {
                cell += char;
            } else if (text[i + 1] === '"') {
                cell += '"';
                i++;
            } else {
                quoted = false;
            }
        } else if (char === '"' && !cell.trim().length) {
            cell = '';
            quoted = true;
            wasQuoted = true;
        } else if (char === delimiter) {
            endCell();
        } else if (char === '\n') {
            endRow();
        } else if (char !== '\r' && !wasQuoted) {
            cell += char;
        }
    }

    endRow();

    return rows;
}

export function isNumeric(type: unknown): boolean {
    return type === 'number' || type === 'integer';
}

/** A numeric cell that is not a number is kept as text so nothing pasted is lost */
export function coerceCell(cell: string, type: unknown): CSVValue {
    if (type === 'boolean') return /^(true|yes|1)$/i.test(cell);

    if (isNumeric(type) && cell.length) {
        const num = Number(cell);
        if (Number.isFinite(num)) return num;
    }

    return cell;
}

<template>
    <TablerModal size='lg'>
        <button
            type='button'
            class='btn-close'
            aria-label='Close'
            @click='emit("close")'
        />
        <div class='modal-status bg-yellow' />
        <div class='modal-header'>
            <span
                class='modal-title'
                v-text='title'
            />
        </div>

        <div
            v-if='stage === "source"'
            class='modal-body py-4'
            @dragover.prevent
            @drop.prevent='drop'
            @paste='pasted'
        >
            <TablerFileInput
                label='File'
                accept='.csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain'
                @change='browse'
            />

            <TablerInput
                v-model='text'
                class='mt-3'
                label='CSV'
                :rows='10'
                :description='"Rows of " + names.join(", ") + " separated by commas or tabs"'
            />

            <TablerInlineAlert
                v-if='error'
                class='mt-3'
                severity='danger'
                title='Import Error'
                :description='error'
            />

            <button
                class='btn btn-primary w-100 mt-4'
                :disabled='!rows.length'
                @click='review("Pasted Text")'
            >
                Preview
            </button>
        </div>

        <div
            v-else
            class='modal-body py-4'
        >
            <TablerToggle
                v-model='header'
                label='First Row is a Header'
            />

            <div class='row g-2'>
                <div
                    v-for='col in cols'
                    :key='col.name'
                    class='col-12 col-md-4'
                >
                    <TablerEnum
                        :model-value='selected(col)'
                        :label='col.name'
                        :required='col.required'
                        :options='[SKIP, ...sources]'
                        @update:model-value='mapping[col.name] = sources.indexOf($event)'
                    />
                </div>
            </div>

            <div class='col-12 d-flex my-1 mt-3'>
                <span
                    class='px-2 user-select-none'
                    v-text='source'
                />
                <span
                    class='ms-auto text-secondary user-select-none'
                    v-text='preview.length + " of " + records.length + (records.length === 1 ? " Row" : " Rows")'
                />
            </div>

            <div class='table-responsive'>
                <table class='table card-table table-vcenter border rounded csv-table'>
                    <thead>
                        <tr>
                            <th
                                v-for='col in cols'
                                :key='col.name'
                                v-text='col.name'
                            />
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for='(row, r) in preview'
                            :key='r'
                        >
                            <td
                                v-for='col in cols'
                                :key='col.name'
                                class='csv-cell'
                                :class='{ "text-danger": invalid(col, cell(row, col)) }'
                                :title='cell(row, col)'
                                v-text='cell(row, col)'
                            />
                        </tr>
                    </tbody>
                </table>
            </div>

            <TablerInlineAlert
                v-if='problems'
                class='mt-3'
                severity='warning'
                :title='problems + (problems === 1 ? " Row has" : " Rows have") + " a missing required or non-numeric value"'
            />

            <div class='row g-2 mt-4'>
                <div class='col-4'>
                    <button
                        class='btn w-100'
                        @click='stage = "source"'
                    >
                        Back
                    </button>
                </div>
                <div class='col-8'>
                    <button
                        class='btn btn-primary w-100'
                        :disabled='!records.length || !mapped'
                        @click='submit'
                        v-text='"Import " + records.length + (records.length === 1 ? " Row" : " Rows")'
                    />
                </div>
            </div>
        </div>
    </TablerModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue'
import TablerModal from './Modal.vue';
import TablerInlineAlert from './InlineAlert.vue';
import TablerInput from './input/Input.vue';
import TablerFileInput from './input/FileInput.vue';
import TablerToggle from './input/Toggle.vue';
import TablerEnum from './input/Enum.vue';
import { parseCSV, detectDelimiter, coerceCell, isNumeric } from './internal/csv';
import type { CSVValue } from './internal/csv';
defineOptions({ name: 'TablerCSV' });

export interface CSVColumn {
    name: string;
    /** JSON Schema type cells are coerced to - `number`, `integer` & `boolean` are converted, anything else is text */
    type?: string;
    required?: boolean;
}

export type CSVRow = Record<string, CSVValue>;

export interface CSVProps {
    columns: Array<string | CSVColumn>;
    title?: string;
}

const props = withDefaults(defineProps<CSVProps>(), {
    title: 'Import CSV'
});

const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'import', rows: CSVRow[]): void;
}>();

const SKIP = 'Not Imported';
const PREVIEW_ROWS = 5;

const stage = ref<'source' | 'preview'>('source');
const text = ref('');
const source = ref('');
const error = ref('');
const header = ref(false);

/** Index of the source column feeding each column, -1 when it is not imported */
const mapping = reactive<Record<string, number>>({});

const cols = computed<CSVColumn[]>(() => {
    return props.columns.map((col) => typeof col === 'string' ? { name: col } : col);
});

const names = computed(() => cols.value.map((col) => col.name));
const delimiter = computed(() => detectDelimiter(text.value));
const rows = computed(() => parseCSV(text.value, delimiter.value));
const records = computed(() => header.value ? rows.value.slice(1) : rows.value);
const preview = computed(() => records.value.slice(0, PREVIEW_ROWS));
const width = computed(() => rows.value.reduce((max, row) => Math.max(max, row.length), 0));
const mapped = computed(() => cols.value.some((col) => mapping[col.name] >= 0));

/** Unique label of each source column - its header, or its position when the first row is data */
const sources = computed(() => {
    const first = rows.value[0] || [];
    const labels: string[] = [];

    for (let i = 0; i < width.value; i++) {
        const name = header.value ? (first[i] ?? '').replace(/\s+/g, ' ') : '';
        const label = name.length && name !== SKIP ? name : `Column ${i + 1}`;
        labels.push(labels.includes(label) ? `${label} (${i + 1})` : label);
    }

    return labels;
});

const problems = computed(() => {
    return records.value.filter((row) => cols.value.some((col) => invalid(col, cell(row, col)))).length;
});

function selected(col: CSVColumn): string {
    return sources.value[mapping[col.name]] ?? SKIP;
}

function cell(row: string[], col: CSVColumn): string {
    const index = mapping[col.name];
    return index >= 0 ? row[index] ?? '' : '';
}

function invalid(col: CSVColumn, value: string): boolean {
    if (!value.length) return Boolean(col.required);
    return isNumeric(col.type) && !Number.isFinite(Number(value));
}

/** Columns are matched by header name, falling back to their position when the first row is data */
function review(name: string) {
    if (!rows.value.length) {
        error.value = 'No rows were found';
        return;
    }

    const first = rows.value[0].map((value) => value.toLowerCase());
    const matches = names.value.map((col) => first.indexOf(col.toLowerCase()));

    header.value = matches.some((index) => index >= 0);

    names.value.forEach((col, i) => {
        if (header.value) mapping[col] = matches[i];
        else mapping[col] = i < width.value ? i : -1;
    });

    error.value = '';
    source.value = name;
    stage.value = 'preview';
}

async function load(input?: File | null) {
    if (!input) return;

    try {
        text.value = await input.text();
        review(input.name);
    } catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
}

async function drop(event: DragEvent) {
    await load(event.dataTransfer?.files[0]);
}

async function browse(event: Event) {
    const input = event.target as HTMLInputElement;
    await load(input.files?.[0]);
    input.value = '';
}

async function pasted() {
    await nextTick();
    if (rows.value.length) review('Pasted Text');
}

function submit() {
    emit('import', records.value.map((row) => {
        const res: CSVRow = {};
        for (const col of cols.value) res[col.name] = coerceCell(cell(row, col), col.type);
        return res;
    }));
}
</script>

<style scoped>
.csv-table {
    table-layout: fixed;
}

.csv-cell {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>

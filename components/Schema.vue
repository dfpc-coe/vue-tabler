<template>
    <div class='px-2 py-2'>
        <TablerLoading v-if='loading' />
        <template v-else>
            <div
                v-for='key in visibleKeys'
                :key='key'
                class='py-2 floating-input'
            >
                <template v-if='widgetSlot(key)'>
                    <slot
                        :name='widgetSlot(key)'
                        :field='key'
                        :property='s.properties[key]'
                        :model-value='data[key]'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :update='(value: unknown) => data[key] = value'
                    />
                </template>
                <template v-else-if='isMultiEnum(s.properties[key])'>
                    <TablerMultiEnum
                        v-model='data[key]'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :description='s.properties[key].description || ""'
                        :options='s.properties[key].items.enum'
                    />
                </template>
                <template v-else-if='s.properties[key].enum'>
                    <TablerEnum
                        :model-value='data[key] ?? ""'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :description='s.properties[key].description || ""'
                        :options='enumOptions(key)'
                        :default='s.properties[key].default'
                        @update:model-value='setEnum(key, $event)'
                    />
                </template>
                <template v-else-if='s.properties[key].type === "string"'>
                    <TablerInput
                        :model-value='textValue(key)'
                        :type='inputType(key)'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :rows='rows(key)'
                        :description='s.properties[key].description || ""'
                        @update:model-value='setText(key, $event)'
                    />
                </template>
                <template v-else-if='s.properties[key].type === "number" || s.properties[key].type === "integer"'>
                    <TablerInput
                        v-model='data[key]'
                        :type='s.properties[key].type'
                        :step='s.properties[key].type === "integer" ? 1 : "any"'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :description='s.properties[key].description || ""'
                    />
                </template>
                <template v-else-if='s.properties[key].type === "boolean"'>
                    <TablerToggle
                        v-model='data[key]'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :description='s.properties[key].description || ""'
                    />
                </template>
                <template v-else-if='isObjectTable(s.properties[key])'>
                    <div class='d-flex align-items-center'>
                        <label
                            class='form-label mb-0'
                            v-text='key'
                        />
                        <span
                            v-if='isRequired(key)'
                            class='text-red mx-1'
                        >*</span>
                        <div
                            v-if='!disabled'
                            class='ms-auto d-flex'
                        >
                            <TablerIconButton
                                title='Clear Table'
                                @click='data[key].splice(0, data[key].length)'
                            >
                                <IconTrash
                                    :size='32'
                                    stroke='1'
                                />
                            </TablerIconButton>
                            <TablerIconButton
                                title='Import CSV'
                                @click='openImport(key)'
                            >
                                <IconDatabaseImport
                                    :size='32'
                                    stroke='1'
                                />
                            </TablerIconButton>
                            <TablerIconButton
                                title='Add Row'
                                @click='openRow(key)'
                            >
                                <IconPlus
                                    :size='32'
                                    stroke='1'
                                />
                            </TablerIconButton>
                        </div>
                    </div>

                    <div
                        v-if='data[key] && data[key].length'
                        class='table-responsive'
                    >
                        <table class='table table-hover card-table table-vcenter border rounded cursor-pointer'>
                            <thead>
                                <tr>
                                    <th
                                        v-for='col in tables[key]'
                                        :key='col'
                                        v-text='col'
                                    />
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    v-for='(row, i) in data[key]'
                                    :key='i'
                                    @click='openRow(key, Number(i))'
                                >
                                    <td
                                        v-for='col in tables[key]'
                                        :key='col'
                                        v-text='row[col]'
                                    />
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <TablerNone
                        v-else
                        :label='key'
                        :create='!disabled'
                        @create='openRow(key)'
                    />
                </template>
                <template v-else-if='unions[key]'>
                    <TablerEnum
                        :model-value='unions[key].labels[variant[key] || 0]'
                        :label='key'
                        :disabled='disabled'
                        :required='isRequired(key)'
                        :description='s.properties[key].description || ""'
                        :options='unions[key].labels'
                        @update:model-value='selectVariant(key, $event)'
                    />

                    <div class='border rounded my-2 py-2 mx-2 px-2'>
                        <TablerSchema
                            :key='variant[key] || 0'
                            v-model='data[key]'
                            :schema='unions[key].variants[variant[key] || 0]'
                            :disabled='disabled'
                        >
                            <template
                                v-for='name in widgetSlots()'
                                #[name]='slotProps'
                            >
                                <slot
                                    :name='name'
                                    v-bind='slotProps'
                                />
                            </template>
                        </TablerSchema>
                    </div>
                </template>
                <template v-else-if='isObject(s.properties[key])'>
                    <div class='d-flex align-items-center'>
                        <label
                            class='form-label mb-0'
                            v-text='key'
                        />
                        <span
                            v-if='isRequired(key)'
                            class='text-red mx-1'
                        >*</span>
                    </div>

                    <div class='border rounded my-2 py-2 mx-2 px-2'>
                        <TablerSchema
                            v-model='data[key]'
                            :schema='s.properties[key]'
                            :disabled='disabled'
                        >
                            <template
                                v-for='name in widgetSlots()'
                                #[name]='slotProps'
                            >
                                <slot
                                    :name='name'
                                    v-bind='slotProps'
                                />
                            </template>
                        </TablerSchema>
                    </div>
                </template>
                <template v-else-if='isPrimitiveList(s.properties[key])'>
                    <div class='d-flex align-items-center'>
                        <label
                            class='form-label mb-0'
                            v-text='key'
                        />
                        <span
                            v-if='isRequired(key)'
                            class='text-red mx-1'
                        >*</span>
                        <div
                            v-if='!disabled'
                            class='ms-auto d-flex'
                        >
                            <TablerIconButton
                                title='Add Entry'
                                @click='push(key)'
                            >
                                <IconPlus
                                    :size='32'
                                    stroke='1'
                                />
                            </TablerIconButton>
                        </div>
                    </div>
                    <div
                        v-if='s.properties[key].description'
                        class='text-muted small mb-1'
                        v-text='s.properties[key].description'
                    />

                    <div
                        v-for='(entry, i) of data[key]'
                        :key='i'
                        class='d-flex align-items-center my-1'
                    >
                        <div class='flex-grow-1'>
                            <TablerToggle
                                v-if='s.properties[key].items.type === "boolean"'
                                v-model='data[key][i]'
                                :label='`${key} ${Number(i) + 1}`'
                                :disabled='disabled'
                            />
                            <TablerInput
                                v-else
                                :model-value='data[key][i]'
                                :type='s.properties[key].items.type === "string" ? "text" : s.properties[key].items.type'
                                :step='s.properties[key].items.type === "integer" ? 1 : "any"'
                                :placeholder='`${key} ${Number(i) + 1}`'
                                :disabled='disabled'
                                @update:model-value='setEntry(key, Number(i), $event)'
                            />
                        </div>
                        <TablerIconButton
                            v-if='!disabled'
                            title='Remove Entry'
                            class='ms-2'
                            @click='data[key].splice(i, 1)'
                        >
                            <IconTrash
                                :size='32'
                                stroke='1'
                            />
                        </TablerIconButton>
                    </div>

                    <TablerNone
                        v-if='!data[key].length'
                        :label='key'
                        :create='!disabled'
                        @create='push(key)'
                    />
                </template>
                <template v-else-if='isJSON(s.properties[key])'>
                    <div class='row'>
                        <TablerInput
                            :model-value='jsonText(key)'
                            :label='key'
                            :rows='jsonRows(key)'
                            :disabled='disabled'
                            :required='isRequired(key)'
                            :description='s.properties[key].description || ""'
                            :error='json[key]?.error || ""'
                            @update:model-value='setJSON(key, String($event ?? ""))'
                        />
                    </div>
                </template>
                <template v-else>
                    <div class='row'>
                        <TablerInput
                            :model-value='data[key]'
                            :label='key'
                            :rows='3'
                            :disabled='disabled'
                            @update:model-value='setText(key, $event)'
                        />
                    </div>
                </template>
            </div>
        </template>

        <TablerModal
            v-if='edit.shown'
            size='lg'
        >
            <button
                type='button'
                class='btn-close'
                aria-label='Close'
                @click='edit.shown = false'
            />
            <div class='modal-status bg-yellow' />
            <div class='modal-header'>
                <span class='modal-title'>Row Editor</span>
                <div class='ms-auto'>
                    <TablerDelete
                        v-if='!disabled && edit.index !== null'
                        displaytype='icon'
                        @delete='removeRow'
                    />
                </div>
            </div>
            <div class='modal-body py-4'>
                <TablerSchema
                    v-model='edit.row'
                    :schema='s.properties[edit.key].items'
                    :disabled='disabled'
                >
                    <template
                        v-for='name in widgetSlots()'
                        #[name]='slotProps'
                    >
                        <slot
                            :name='name'
                            v-bind='slotProps'
                        />
                    </template>
                </TablerSchema>

                <button
                    v-if='!disabled'
                    class='btn btn-primary w-100 mt-4'
                    @click='saveRow'
                >
                    Done
                </button>
            </div>
        </TablerModal>

        <TablerCSV
            v-if='csv.shown'
            :title='"Import " + csv.key'
            :columns='csvColumns'
            @close='csv.shown = false'
            @import='importCSV'
        />
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, toRaw } from 'vue'
import TablerInput from './input/Input.vue';
import TablerToggle from './input/Toggle.vue';
import TablerEnum from './input/Enum.vue';
import TablerMultiEnum from './input/MultiEnum.vue';
import TablerLoading from './Loading.vue';
import TablerModal from './Modal.vue';
import TablerCSV from './CSV.vue';
import type { CSVColumn, CSVRow } from './CSV.vue';
import TablerDelete from './Delete.vue';
import TablerNone from './None.vue';
import TablerIconButton from './IconButton.vue';
import { isMultiEnum } from './schema-types';
import {
    IconPlus,
    IconTrash,
    IconDatabaseImport,
} from '@tabler/icons-vue';

defineOptions({ name: 'TablerSchema' });

export interface SchemaProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    modelValue: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    schema: any;
    disabled?: boolean;
}

const props = withDefaults(defineProps<SchemaProps>(), {
    disabled: false
});

const emit = defineEmits<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (e: 'update:modelValue', value: any): void;
}>();

const slots = defineSlots<Record<string, (props: Record<string, unknown>) => unknown>>();

const loading = ref(true);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const s = computed<any>(() => normalize(props.schema || {}, props.schema || {}, []));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data = ref<any>({});

const edit = reactive<{
    shown: boolean;
    key: string;
    index: number | null;
    row: Record<string, unknown>;
}>({
    shown: false,
    key: '',
    index: null,
    row: {}
});

const csv = reactive({
    shown: false,
    key: ''
});

/** Selected union variant index per property key */
const variant = reactive<Record<string, number>>({});

/** String properties that held a line break when loaded stay a textarea while they are edited */
const multiline = reactive<Record<string, boolean>>({});

/** Text of the properties edited as raw JSON while it is typed, with the error of text that does not parse */
const json = reactive<Record<string, { text: string; error: string }>>({});

/** Property names of the schema last resolved, values of those a new schema drops are removed */
let known = new Set<string>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = (value: any) => JSON.parse(JSON.stringify(value));

/** Look up a local `#/...` JSON Pointer */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lookup(root: any, ref: string): any {
    if (!ref.startsWith('#/')) return undefined;

    let node = root;
    for (const part of ref.slice(2).split('/')) {
        if (!node || typeof node !== 'object') return undefined;
        node = node[decodeURIComponent(part).replace(/~1/g, '/').replace(/~0/g, '~')];
    }

    return node;
}

/**
 * A copy of the schema with local $refs inlined and nullable types reduced
 * to the type they wrap - a recursive $ref is left in place
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(node: any, root: any, seen: string[]): any {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return node;

    if (typeof node.$ref === 'string') {
        const target = seen.includes(node.$ref) ? undefined : lookup(root, node.$ref);
        if (!target || typeof target !== 'object') return node;

        const { $ref, ...rest } = node;
        return normalize({ ...target, ...rest }, root, [...seen, $ref]);
    }

    const res = { ...node };

    if (Array.isArray(res.type)) {
        res.type = res.type.find((t: unknown) => t !== 'null');
    }

    for (const union of ['oneOf', 'anyOf']) {
        if (!Array.isArray(res[union])) continue;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const members = res[union].map((m: any) => normalize(m, root, seen));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const values = members.filter((m: any) => m && m.type !== 'null');

        if (values.length === 1 && members.length > 1 && typeof values[0] === 'object') {
            delete res[union];
            return normalize({ ...values[0], ...res }, root, seen);
        }

        res[union] = members;
    }

    if (res.properties && typeof res.properties === 'object') {
        res.properties = Object.fromEntries(Object.entries(res.properties).map(([name, prop]) => {
            return [name, normalize(prop, root, seen)];
        }));
    }

    if (res.items && typeof res.items === 'object') {
        res.items = normalize(res.items, root, seen);
    }

    return res;
}

const requiredKeys = computed<Set<string>>(() => {
    return new Set(Array.isArray(s.value.required) ? s.value.required : []);
});

const isRequired = (key: string): boolean => {
    return requiredKeys.value.has(key) || s.value.properties[key].required === true;
}

/** Names of the `widget-<name>` slots the parent provides, passed on to nested forms */
const widgetSlots = (): string[] => {
    return Object.keys(slots).filter((name) => name.startsWith('widget-'));
}

/** Name of the `widget-<name>` slot a property's `@widget` hint is rendered with, when the parent provides one */
const widgetSlot = (key: string): string | undefined => {
    const widget = s.value.properties[key]['@widget'];
    if (typeof widget !== 'string') return;
    const name = `widget-${widget}`;
    return slots[name] ? name : undefined;
}

/** Properties with a fixed const value are seeded but never rendered */
const visibleKeys = computed<string[]>(() => {
    if (!s.value.properties) return [];
    return Object.keys(s.value.properties).filter((key) => s.value.properties[key].const === undefined);
});

/** An optional dropdown gets an empty option so that it can be left unset */
const enumOptions = (key: string): string[] => {
    const options: string[] = s.value.properties[key].enum;
    if (isRequired(key) || options.includes('')) return options;
    return ['', ...options];
}

const setEnum = (key: string, value: unknown) => {
    if (value === '' && !s.value.properties[key].enum.includes('')) {
        delete data.value[key];
    } else {
        data.value[key] = value;
    }
}

/** Input types of the string formats that have a native input */
const FORMAT_TYPES: Record<string, string> = {
    'date': 'date',
    'date-time': 'datetime-local',
    'email': 'email',
    'uri': 'url',
};

const inputType = (key: string): string => {
    return FORMAT_TYPES[s.value.properties[key].format] || 'text';
}

/** A date-time is stored as an ISO 8601 UTC string and edited in local time */
const textValue = (key: string): string | number | null | undefined => {
    const value = data.value[key];
    if (s.value.properties[key].format !== 'date-time' || typeof value !== 'string' || !value) return value;

    const date = new Date(value);
    if (isNaN(date.getTime())) return value;

    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/** An optional text property that is emptied is dropped from the value */
const setText = (key: string, value: unknown) => {
    if ((value === '' || value === undefined) && !isRequired(key)) {
        delete data.value[key];
        return;
    }

    if (s.value.properties[key].format === 'date-time' && typeof value === 'string') {
        const date = new Date(value);
        if (!isNaN(date.getTime())) value = date.toISOString();
    }

    data.value[key] = value;
}

const setEntry = (key: string, index: number, value: unknown) => {
    const numeric = ['number', 'integer'].includes(s.value.properties[key].items.type);
    data.value[key][index] = numeric && value === undefined ? 0 : value;
}

/** Objects and arrays the form has no inputs for are edited as raw JSON */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isJSON = (prop: any): boolean => {
    return prop.type === 'object' || prop.type === 'array';
}

const jsonText = (key: string): string => {
    if (json[key]) return json[key].text;
    const value = data.value[key];
    return value === undefined || value === null ? '' : JSON.stringify(value, null, 4);
}

const jsonRows = (key: string): number => {
    return Math.max(3, jsonText(key).split('\n').length);
}

const setJSON = (key: string, text: string) => {
    json[key] = { text, error: '' };

    if (!text.trim()) {
        delete data.value[key];
        return;
    }

    try {
        const value = JSON.parse(text);
        const type = s.value.properties[key].type;

        if (type === 'array' ? !Array.isArray(value) : (!value || typeof value !== 'object' || Array.isArray(value))) {
            json[key].error = type === 'array' ? 'Must be a JSON array' : 'Must be a JSON object';
            return;
        }

        data.value[key] = value;
    } catch {
        json[key].error = 'Invalid JSON';
    }
}

const rows = (key: string): number => {
    const value = data.value[key];
    const lines = typeof value === 'string' ? value.split('\n').length : 1;
    return multiline[key] ? Math.max(2, lines) : lines;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isObject = (prop: any): boolean => {
    return prop.type === 'object' && !!prop.properties;
}

/** The object members of an anyOf/oneOf, ignoring a null member used to mark a nullable value */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const unionVariants = (prop: any): any[] => {
    const members = prop.oneOf || prop.anyOf;
    if (!Array.isArray(members)) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return members.filter((m: any) => m && m.type !== 'null');
}

/** A choice between two or more object shapes, rendered with a variant picker */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isUnion = (prop: any): boolean => {
    const variants = unionVariants(prop);
    return variants.length >= 2 && variants.every((v) => isObject(v));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const variantLabels = (variants: any[]): string[] => {
    const labels: string[] = [];

    variants.forEach((v, i) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const discriminator = Object.values(v.properties as Record<string, any>).find((p) => p.const !== undefined);
        let label = v.title || (discriminator ? String(discriminator.const) : `Option ${i + 1}`);
        if (labels.includes(label)) label = `${label} (${i + 1})`;
        labels.push(label);
    });

    return labels;
}

/** Variants and picker labels of every union property */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const unions = computed<Record<string, { variants: any[]; labels: string[] }>>(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res: Record<string, { variants: any[]; labels: string[] }> = {};

    for (const key in (s.value.properties || {})) {
        const prop = s.value.properties[key];
        if (!isUnion(prop)) continue;

        const variants = unionVariants(prop);
        res[key] = { variants, labels: variantLabels(variants) };
    }

    return res;
});

/** Pick the variant a stored value belongs to by the most matching const properties, then by required keys */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const detectVariant = (variants: any[], value: any): number => {
    if (!value || typeof value !== 'object') return 0;

    const matched: number[] = variants.map((v) => {
        let count = 0;

        for (const [k, p] of Object.entries(v.properties)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const expected = (p as any).const;
            if (expected === undefined || value[k] === undefined) continue;
            if (value[k] !== expected) return -1;
            count++;
        }

        return count;
    });

    const best = Math.max(...matched);
    if (best > 0) return matched.indexOf(best);

    for (let i = 0; i < variants.length; i++) {
        if (matched[i] === -1) continue;
        const required: string[] = Array.isArray(variants[i].required) ? variants[i].required : [];
        if (required.length && required.every((k) => value[k] !== undefined)) return i;
    }

    return 0;
}

/** A fresh value for a variant holding only its const properties, the nested form seeds the rest */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const seedVariant = (prop: any, index: number): Record<string, unknown> => {
    const seed: Record<string, unknown> = {};
    const v = unionVariants(prop)[index];
    if (!v) return seed;

    for (const [k, p] of Object.entries(v.properties)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((p as any).const !== undefined) seed[k] = (p as any).const;
    }

    return seed;
}

const selectVariant = (key: string, label: string) => {
    const index = unions.value[key].labels.indexOf(label);
    if (index === -1 || index === variant[key]) return;

    variant[key] = index;
    data.value[key] = seedVariant(s.value.properties[key], index);
}

const resolveVariants = () => {
    for (const key in unions.value) {
        variant[key] = detectVariant(unions.value[key].variants, data.value[key]);
    }
}

const resolveMultiline = () => {
    for (const key in (s.value.properties || {})) {
        const value = data.value[key];
        if (typeof value === 'string' && value.includes('\n')) multiline[key] = true;
    }
}

/** An array of objects with known properties is rendered as a table with a row editor */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isObjectTable = (prop: any): boolean => {
    return prop.type === 'array'
        && prop.items
        && prop.items.type === 'object'
        && !!prop.items.properties;
}

/** An array of strings, numbers or booleans is rendered as a list of inline inputs */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isPrimitiveList = (prop: any): boolean => {
    return prop.type === 'array'
        && prop.items
        && !prop.items.enum
        && ['string', 'number', 'integer', 'boolean'].includes(prop.items.type);
}

/** Column names of every object table property */
const tables = computed<Record<string, string[]>>(() => {
    const res: Record<string, string[]> = {};

    for (const key in (s.value.properties || {})) {
        const prop = s.value.properties[key];
        if (isObjectTable(prop)) res[key] = Object.keys(prop.items.properties);
    }

    return res;
});

const push = (key: string) => {
    const items = s.value.properties[key].items;

    if (!items || items.type === 'string') {
        data.value[key].push('');
    } else if (items.type === 'object') {
        data.value[key].push({});
    } else if (items.type === 'array') {
        data.value[key].push([]);
    } else if (items.type === 'boolean') {
        data.value[key].push(false);
    } else if (items.type === 'number' || items.type === 'integer') {
        data.value[key].push(0);
    } else {
        data.value[key].push('');
    }
}

const openRow = (key: string, index?: number) => {
    edit.key = key;
    edit.index = index ?? null;
    edit.row = index === undefined ? {} : clone(data.value[key][index]);
    edit.shown = true;
}

const saveRow = () => {
    const row = clone(edit.row);

    if (edit.index === null) {
        data.value[edit.key].push(row);
    } else {
        data.value[edit.key][edit.index] = row;
    }

    edit.shown = false;
}

const removeRow = () => {
    if (edit.index !== null) {
        data.value[edit.key].splice(edit.index, 1);
    }

    edit.shown = false;
}

const openImport = (key: string) => {
    csv.key = key;
    csv.shown = true;
}

const csvColumns = computed<CSVColumn[]>(() => {
    const items = s.value.properties?.[csv.key]?.items || {};

    return (tables.value[csv.key] || []).map((name) => ({
        name,
        type: items.properties[name].type,
        required: (items.required || []).includes(name)
    }));
});

const importCSV = (rows: CSVRow[]) => {
    data.value[csv.key].push(...rows);
    csv.shown = false;
}

/** Seed missing keys from the schema default, falling back to an empty value of the right shape */
const updateDataDefaults = () => {
    if (s.value.properties) {
        for (const key in s.value.properties) {
            const prop = s.value.properties[key];
            const current = data.value[key];

            if (current === null) {
                if (isUnion(prop)) {
                    data.value[key] = seedVariant(prop, 0);
                } else if (prop.type === 'array') {
                    data.value[key] = [];
                } else if (prop.type === 'object') {
                    data.value[key] = {};
                }

                continue;
            }

            if (current !== undefined) continue;

            if (prop.const !== undefined) {
                data.value[key] = clone(prop.const);
            } else if (prop.default !== undefined) {
                data.value[key] = clone(prop.default);
            } else if (isUnion(prop)) {
                data.value[key] = seedVariant(prop, 0);
            } else if (prop.type === 'array') {
                data.value[key] = [];
            } else if (prop.type === 'boolean') {
                data.value[key] = false;
            } else if (prop.type === 'object') {
                data.value[key] = {};
            } else if (prop.type === 'string' && !prop.enum && isRequired(key)) {
                data.value[key] = '';
            }
        }
    }
}

/** Drop the values of properties the previous schema had and the current one does not */
const prune = () => {
    const current = new Set<string>(Object.keys(s.value.properties || {}));

    for (const key of known) {
        if (current.has(key)) continue;

        delete data.value[key];
        delete variant[key];
        delete multiline[key];
        delete json[key];
    }

    known = current;
}

const resolve = () => {
    prune();
    updateDataDefaults();
    resolveVariants();
    resolveMultiline();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const load = (value: any) => {
    data.value = value && typeof value === 'object' && !Array.isArray(value) ? clone(value) : {};
    for (const key in json) delete json[key];
    resolve();
}

watch(data, () => {
    emit('update:modelValue', data.value);
}, { deep: true })

watch(() => props.schema, resolve, { deep: true });

watch(() => props.modelValue, (value) => {
    if (toRaw(value) === toRaw(data.value)) return;
    if (JSON.stringify(value) === JSON.stringify(data.value)) return;

    load(value);
}, { deep: true });

onMounted(() => {
    load(props.modelValue);
    loading.value = false;
})
</script>

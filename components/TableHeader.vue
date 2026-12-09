<template>
    <thead>
        <tr>
            <th
                v-for='s in shown'
                :key='s.name'
            >
                <div class='d-flex align-items-center'>
                    <span
                        :class='{ "cursor-pointer": s.sortable !== false }'
                        @click='s.sortable !== false && updateSort(s.name)'
                        v-text='s.label ?? s.name'
                    />
                    <span
                        v-if='s.name === sort'
                        class='ms-auto'
                    >
                        <IconChevronDown
                            v-if='order === "asc"'
                            :size='16'
                            stroke='1'
                            class='cursor-pointer'
                            @click='updateOrder("desc")'
                        />
                        <IconChevronUp
                            v-else
                            :size='16'
                            stroke='1'
                            class='cursor-pointer'
                            @click='updateOrder("asc")'
                        />
                    </span>

                    <template v-if='shown[shown.length - 1] === s'>
                        <div class='ms-auto'>
                            <TablerDropdown>
                                <IconSettings
                                    :size='16'
                                    stroke='1'
                                    class='mx-2 dropdown-toggle cursor-pointer'
                                />

                                <template #dropdown>
                                    <div
                                        v-for='(h, h_it) of header'
                                        :key='h_it'
                                    >
                                        <label class='form-check subheader mb-1 mx-1'>
                                            <input
                                                class='form-check-input'
                                                type='checkbox'
                                                :checked='h.display'
                                                @click.stop
                                                @change='displayHeader(h_it, $event)'
                                            >
                                            <span
                                                class='form-check-label'
                                                v-text='h.label ?? h.name'
                                            />
                                        </label>
                                    </div>
                                    <div
                                        v-if='allowExport'
                                        class='px-1 pt-1'
                                    >
                                        <button
                                            type='button'
                                            class='btn btn-sm btn-secondary w-100'
                                            @click='emit("export")'
                                        >
                                            Export
                                        </button>
                                    </div>
                                </template>
                            </TablerDropdown>
                        </div>
                    </template>
                </div>
            </th>
            <slot />
        </tr>
    </thead>
</template>

<script setup lang='ts'>
import { computed } from 'vue';
import {
    IconChevronUp,
    IconChevronDown,
    IconSettings
} from '@tabler/icons-vue';
import TablerDropdown from './Dropdown.vue';

export interface TableHeaderItem {
    /** Column key - emitted as the sort field */
    name: string;
    display: boolean;
    /** Text shown in place of the name */
    label?: string;
    /** Set false for a column that cannot be sorted by */
    sortable?: boolean;
}

const props = withDefaults(defineProps<{
    header: TableHeaderItem[];
    order?: string;
    sort?: string;
    /** Offer an Export action in the column menu */
    allowExport?: boolean;
}>(), {
    order: 'desc',
    sort: undefined,
    allowExport: false,
});

const emit = defineEmits<{
    (e: 'update:order', order: string): void;
    (e: 'update:sort', sort: string): void;
    (e: 'update:header', header: TableHeaderItem[]): void;
    (e: 'export'): void;
}>();

const shown = computed(() => {
   return props.header.filter((h) => {
        return h.display;
   });
});

function updateSort(sort: string) {
    if (sort === props.sort) {
        updateOrder(props.order === 'asc' ? 'desc' : 'asc');
    } else {
        emit('update:sort', sort);
    }
}

function updateOrder(order: string) {
    emit('update:order', order);
}

function displayHeader(h_it: number, $event: Event) {
    const header = props.header.map((h) => ({ ...h }));
    header[h_it].display = ($event.target as HTMLInputElement).checked;
    emit('update:header', header);
}
</script>

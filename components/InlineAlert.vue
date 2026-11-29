<template>
    <div
        v-if='visible'
        class='col-lg-12'
    >
        <div
            class='alert d-flex'
            :class='`alert-${props.severity} ${props.dismissable ? "alert-dismissible" : ""}`'
            role='alert'
        >
            <div class='alert-icon'>
                <slot name='icon'>
                    <IconInfoCircle
                        v-if='props.severity === "info"'
                        :size='24'
                        stroke='1'
                    />
                    <IconExclamationCircle
                        v-else-if='props.severity === "danger"'
                        :size='24'
                        stroke='1'
                    />
                    <IconAlertTriangle
                        v-else-if='props.severity === "warning"'
                        :size='24'
                        stroke='1'
                    />
                    <IconCheck
                        v-else-if='props.severity === "success"'
                        :size='24'
                        stroke='1'
                    />
                    <IconQuestionMark
                        v-else
                        :size='24'
                        stroke='1'
                    />
                </slot>
            </div>

            <div>
                <h4
                    class='alert-heading'
                    v-text='props.title'
                />
                <div
                    v-if='props.description'
                    class='alert-description'
                    v-text='props.description'
                />
            </div>
            <a
                v-if='props.dismissable'
                class='btn-close'
                role='button'
                aria-label='close'
                @click='dismiss'
            />
        </div>
    </div>
</template>

<script setup lang='ts'>
import { ref } from 'vue';
import {
    IconCheck,
    IconQuestionMark,
    IconInfoCircle,
    IconExclamationCircle,
    IconAlertTriangle
} from '@tabler/icons-vue';

export interface InlineAlertProps {
    severity?: 'info' | 'danger' | 'warning' | 'success';
    title: string;
    description?: string;
    dismissable?: boolean;
}

const props = withDefaults(defineProps<InlineAlertProps>(), {
    severity: 'info',
    description: undefined,
    dismissable: false,
});

const emit = defineEmits<{
    (e: 'close'): void;
}>();

const visible = ref(true);

function dismiss() {
    visible.value = false;
    emit('close');
}
</script>

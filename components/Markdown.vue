<template>
    <!-- eslint-disable vue/no-v-html -->
    <div
        class='tabler-markdown'
        :class='{ "tabler-markdown--breaks": breaks }'
        :style='autowrap && !breaks ? `white-space: pre-wrap;` : ``'
        v-html='html'
    />
    <!-- eslint-enable vue/no-v-html -->
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DOMPurify from 'dompurify'
import { marked } from 'marked'

export interface MarkdownProps {
    markdown: string;
    autowrap?: boolean;
    /**
     * Keep single line breaks inside of paragraphs - unlike `autowrap` the newlines Markdown
     * puts between blocks aren't rendered so tables & lists don't gain blank lines
     */
    breaks?: boolean;
}

const props = withDefaults(defineProps<MarkdownProps>(), {
    autowrap: true,
    breaks: false
});

const FORBID_TAGS = ['form', 'button', 'select', 'option', 'optgroup', 'textarea', 'datalist', 'fieldset', 'label'];
const FORBID_STYLE = ['position', 'z-index', 'inset', 'top', 'right', 'bottom', 'left'];

let purify: ReturnType<typeof DOMPurify> | undefined;

function sanitizer(): ReturnType<typeof DOMPurify> {
    if (purify) return purify;

    purify = DOMPurify(window);

    purify.addHook('afterSanitizeAttributes', (node) => {
        if (!(node instanceof HTMLElement)) return;

        // GFM task lists render as disabled checkboxes
        if (node instanceof HTMLInputElement && !(node.type === 'checkbox' && node.disabled)) {
            node.remove();
            return;
        }

        if (node.hasAttribute('style')) {
            for (const property of FORBID_STYLE) node.style.removeProperty(property);
            if (!node.getAttribute('style')) node.removeAttribute('style');
        }
    });

    return purify;
}

function sanitizeHtml(html: string): string {
    return sanitizer().sanitize(html, {
        USE_PROFILES: {
            html: true
        },
        FORBID_TAGS
    })
}

const html = computed(() => {
    const rendered = marked.parse(props.markdown, {
        async: false,
        gfm: true
    })

    return sanitizeHtml(rendered)
})
</script>

<style src='./internal/markdown.css' />

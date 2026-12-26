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

const ALLOWED_TAGS = [
    'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'center', 'code', 'col', 'colgroup',
    'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'font', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'hr', 'i', 'img', 'input', 'ins', 'kbd', 'li', 'mark', 'ol', 'p', 'pre', 'q', 's', 'samp',
    'small', 'span', 'strike', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td',
    'tfoot', 'th', 'thead', 'tr', 'tt', 'u', 'ul'
];

const ALLOWED_ATTR = [
    'href', 'title', 'alt', 'src', 'width', 'height', 'align', 'valign', 'colspan', 'rowspan',
    'start', 'type', 'checked', 'disabled', 'open', 'class', 'border', 'cellpadding',
    'cellspacing', 'bgcolor', 'color', 'face', 'size', 'lang', 'dir'
];

const ALLOWED_CLASS = /^language-[\w-]+$/;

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

        if (node.hasAttribute('class')) {
            const classes = Array.from(node.classList).filter((name) => ALLOWED_CLASS.test(name));
            if (classes.length) node.setAttribute('class', classes.join(' '));
            else node.removeAttribute('class');
        }

        if (node instanceof HTMLAnchorElement && node.hasAttribute('href')) {
            node.setAttribute('rel', 'noopener noreferrer');
        }
    });

    return purify;
}

function sanitizeHtml(html: string): string {
    return sanitizer().sanitize(html, {
        ALLOWED_TAGS,
        ALLOWED_ATTR,
        ALLOW_DATA_ATTR: false,
        ALLOW_ARIA_ATTR: false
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

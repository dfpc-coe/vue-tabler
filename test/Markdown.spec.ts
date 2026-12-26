import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Markdown from '../components/Markdown.vue'

describe('TablerMarkdown', () => {
    it('renders markdown and basic HTML', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '# Title\n\n<div class="note">Allowed HTML</div>'
            }
        })

        expect(wrapper.html()).toContain('<h1>Title</h1>')
        expect(wrapper.html()).toContain('<div class="note">Allowed HTML</div>')
    })

    it('sanitizes unsafe HTML before rendering', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '<img src="x" onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">bad</a>'
            }
        })

        expect(wrapper.html()).toContain('<img src="x">')
        expect(wrapper.html()).toContain('<a>bad</a>')
        expect(wrapper.html()).not.toContain('onerror')
        expect(wrapper.html()).not.toContain('<script>')
        expect(wrapper.html()).not.toContain('javascript:')
    })

    it('removes form controls', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '<form action="https://example.com" method="post"><label>Password</label><input type="password" name="p"><input type="submit"><textarea></textarea><select><option>a</option></select><button>Sign in</button></form>'
            }
        })

        for (const tag of ['<form', '<input', '<button', '<textarea', '<select', '<option', '<label', 'example.com']) {
            expect(wrapper.html()).not.toContain(tag)
        }
    })

    it('removes positioning from inline styles', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '<div style="position:fixed !important;inset:0;top:0;z-index:9999;color:red">overlay</div><div style="position:absolute">empty</div>'
            }
        })

        expect(wrapper.html()).toContain('<div style="color: red;">overlay</div>')
        expect(wrapper.html()).toContain('<div>empty</div>')
        expect(wrapper.html()).not.toContain('position')
        expect(wrapper.html()).not.toContain('z-index')
    })

    it('keeps task list checkboxes and tables', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '- [x] Done\n- [ ] Todo\n\n<table style="width: 100%;"><tr><td>Cell</td></tr></table>'
            }
        })

        expect(wrapper.findAll('input[type="checkbox"][disabled]')).toHaveLength(2)
        expect(wrapper.html()).toContain('<table style="width: 100%;">')
    })
})

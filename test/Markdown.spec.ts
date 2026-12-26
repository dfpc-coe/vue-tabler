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
        expect(wrapper.html()).toContain('<div>Allowed HTML</div>')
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

        expect(wrapper.html()).toContain('<div>overlay</div>')
        expect(wrapper.html()).toContain('<div>empty</div>')
        const content = wrapper.find('.tabler-markdown').element.innerHTML
        for (const text of ['style', 'position', 'inset', 'z-index']) {
            expect(content).not.toContain(text)
        }
    })

    it('keeps task list checkboxes and tables', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '- [x] Done\n- [ ] Todo\n\n<table style="width: 100%;"><tr><td>Cell</td></tr></table>\n\n| L | C | R |\n|:--|:-:|--:|\n| a | b | c |'
            }
        })

        expect(wrapper.findAll('input[type="checkbox"][disabled]')).toHaveLength(2)
        expect(wrapper.html()).toContain('<td>Cell</td>')
        expect(wrapper.findAll('td[align]').map((td) => td.attributes('align'))).toEqual(['left', 'center', 'right'])
    })

    it('removes style elements', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: 'note\n\n<style>html:has(img[src*="token=a"]) { --f: url("/api/proxy/image?url=https://example.com/a") } html { background-image: var(--f, none) }</style>'
            }
        })

        expect(wrapper.html()).toContain('<p>note</p>')
        for (const text of ['<style', ':has', 'example.com', 'background-image']) {
            expect(wrapper.html()).not.toContain(text)
        }
    })

    it('removes elements Markdown has no use for', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '<audio autoplay src="/a.mp3"></audio><video src="/a.mp4"></video><map name="m"><area href="https://example.com"></map><dialog open>d</dialog><nav>n</nav><svg><a href="https://example.com">s</a></svg><math><mi>x</mi></math><iframe src="https://example.com"></iframe>'
            }
        })

        for (const tag of ['<audio', '<video', '<map', '<area', '<dialog', '<nav', '<svg', '<math', '<iframe', 'example.com']) {
            expect(wrapper.html()).not.toContain(tag)
        }
    })

    it('removes ids, data attributes and application classes', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: '<a id="app" name="app" class="stretched-link btn btn-primary" data-bs-toggle="modal" data-bs-target="#x" aria-label="x" target="_blank" href="https://example.com">link</a>\n\n```js\ncode\n```'
            }
        })

        expect(wrapper.html()).toContain('<a href="https://example.com" rel="noopener noreferrer">link</a>')
        expect(wrapper.html()).toContain('<code class="language-js">')
    })

    it('removes inline styles', () => {
        const wrapper = mount(Markdown, {
            props: {
                markdown: [
                    '<div style="transform: translate(-50px, -50px); color: rgb(255, 0, 0)">a</div>',
                    '<div style="background-image: url(/api/proxy/image?url=https://example.com/a); font-weight: bold">b</div>',
                    '<div style="margin-top: -500px; margin-left: 4px; text-align: center">c</div>',
                    '<div style="float: left; opacity: 0; pointer-events: none; --x: url(/a)">d</div>',
                    '<div style="width: expression(alert(1)); height: calc(100vh); padding-left: 2px">e</div>'
                ].join('')
            }
        })

        expect(wrapper.findAll('.tabler-markdown > div').map((div) => div.text())).toEqual(['a', 'b', 'c', 'd', 'e'])
        const content = wrapper.find('.tabler-markdown').element.innerHTML
        for (const text of ['style', 'url(', 'example.com', 'transform', 'margin', 'expression', 'pointer-events']) {
            expect(content).not.toContain(text)
        }
    })
})

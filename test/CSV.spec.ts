import { afterEach, describe, expect, it } from 'vitest'
import { mount, flushPromises, VueWrapper } from '@vue/test-utils'
import CSV from '../components/CSV.vue'
import { parseCSV, detectDelimiter } from '../components/internal/csv'

let wrapper: VueWrapper | undefined

const body = () => document.body
const primary = () => body().querySelector('.modal-body .btn-primary') as HTMLButtonElement

async function type(text: string) {
    const textarea = body().querySelector('textarea') as HTMLTextAreaElement
    textarea.value = text
    textarea.dispatchEvent(new Event('input'))
    await flushPromises()
}

async function select(index: number, value: string) {
    const el = body().querySelectorAll('select')[index] as HTMLSelectElement
    el.value = value
    el.dispatchEvent(new Event('change'))
    await flushPromises()
}

afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    document.body.innerHTML = ''
})

describe('parseCSV', () => {
    it('keeps delimiters, line breaks and escaped quotes of quoted cells', () => {
        expect(parseCSV('"a, b","say ""hi""","two\nlines"\r\n plain , 7 ,"  kept  "\n\n')).toEqual([
            ['a, b', 'say "hi"', 'two\nlines'],
            ['plain', '7', '  kept  '],
        ])
    })

    it('prefers tabs, then commas, then semicolons', () => {
        expect(detectDelimiter('a\tb,c')).toBe('\t')
        expect(detectDelimiter('a,b;c')).toBe(',')
        expect(detectDelimiter('a;b')).toBe(';')
        expect(parseCSV('a, b\tc')).toEqual([['a, b', 'c']])
    })
})

describe('TablerCSV', () => {
    it('maps columns by header name and coerces cells', async () => {
        wrapper = mount(CSV, {
            attachTo: document.body,
            props: {
                columns: [
                    { name: 'Name', type: 'string', required: true },
                    { name: 'Port', type: 'integer' },
                    { name: 'Secure', type: 'boolean' },
                ],
            },
        })

        expect(primary().disabled).toBe(true)

        await type('secure,PORT,extra,name\nyes,80,x,"a, b"\nno,oops,y,')
        primary().click()
        await flushPromises()

        expect(body().textContent).toContain('2 of 2 Rows')
        expect(body().querySelectorAll('tbody tr').length).toBe(2)
        expect(body().querySelectorAll('td.text-danger').length).toBe(2)
        expect(body().textContent).toContain('1 Row has a missing required or non-numeric value')

        primary().click()
        await flushPromises()

        expect(wrapper.emitted('import')).toEqual([[[
            { Name: 'a, b', Port: 80, Secure: true },
            { Name: '', Port: 'oops', Secure: false },
        ]]])
    })

    it('maps headerless rows by position and lets the mapping be changed', async () => {
        wrapper = mount(CSV, {
            attachTo: document.body,
            props: { columns: ['ShareId', 'Password'] },
        })

        await type('a\t1\nb\t2')
        primary().click()
        await flushPromises()

        await select(0, 'Column 2')
        await select(1, 'Not Imported')

        primary().click()
        await flushPromises()

        expect(wrapper.emitted('import')).toEqual([[[
            { ShareId: '1', Password: '' },
            { ShareId: '2', Password: '' },
        ]]])
    })

    it('treats the first row as data once the header toggle is turned off', async () => {
        wrapper = mount(CSV, {
            attachTo: document.body,
            props: { columns: ['ShareId', 'Password'] },
        })

        await type('ShareId,Password\na,1')
        primary().click()
        await flushPromises()

        expect(primary().textContent).toContain('Import 1 Row')

        const toggle = body().querySelector('.form-check-input') as HTMLInputElement
        toggle.checked = false
        toggle.dispatchEvent(new Event('change'))
        await flushPromises()

        expect(primary().textContent).toContain('Import 2 Rows')
    })

    it('reads a dropped file and goes back to the source', async () => {
        wrapper = mount(CSV, {
            attachTo: document.body,
            props: { columns: ['ShareId', 'Password'] },
        })

        const drop = new Event('drop') as Event & { dataTransfer?: unknown }
        drop.dataTransfer = { files: [new File(['a,1\n'], 'shares.csv', { type: 'text/csv' })] }
        body().querySelector('.modal-body')?.dispatchEvent(drop)
        await flushPromises()

        expect(body().textContent).toContain('shares.csv')
        expect(primary().textContent).toContain('Import 1 Row')

        ;(body().querySelector('.modal-body .btn:not(.btn-primary)') as HTMLElement).click()
        await flushPromises()

        expect((body().querySelector('textarea') as HTMLTextAreaElement).value).toBe('a,1\n')

        ;(body().querySelector('.btn-close') as HTMLElement).click()
        expect(wrapper.emitted('close')).toHaveLength(1)
    })
})

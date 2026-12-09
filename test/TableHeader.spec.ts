import { afterEach, describe, expect, it } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import TableHeader from '../components/TableHeader.vue'

let wrapper: VueWrapper | undefined

const header = [
    { name: 'name', display: true },
    { name: 'created', display: true },
    { name: 'hidden', display: false },
]

const mountHeader = (props: Record<string, unknown> = {}) => {
    wrapper = mount(TableHeader, {
        props: { header, sort: 'name', order: 'asc', ...props },
        attachTo: document.body,
    })

    return wrapper
}

const openMenu = async () => {
    await wrapper!.find('.dropdown-toggle').trigger('click')
    await nextTick()
}

describe('TablerTableHeader', () => {
    afterEach(() => {
        wrapper?.unmount()
        wrapper = undefined
    })

    it('renders only displayed columns', () => {
        const cells = mountHeader().findAll('th')
        expect(cells.map((th) => th.find('span').text())).toEqual(['name', 'created'])
    })

    it('emits update:sort when a column name is clicked', async () => {
        const w = mountHeader()
        await w.findAll('th')[1].find('span').trigger('click')
        expect(w.emitted('update:sort')).toEqual([['created']])
    })

    it('flips the order when the sorted column name is clicked', async () => {
        const w = mountHeader()
        await w.findAll('th')[0].find('span').trigger('click')
        expect(w.emitted('update:sort')).toBeUndefined()
        expect(w.emitted('update:order')).toEqual([['desc']])
    })

    it('emits update:order from the sorted column toggle', async () => {
        const w = mountHeader()
        await w.findAll('th')[0].find('svg').trigger('click')
        expect(w.emitted('update:order')).toEqual([['desc']])
    })

    it('emits a copied header when a column is toggled', async () => {
        const w = mountHeader()
        await openMenu()

        const boxes = document.body.querySelectorAll<HTMLInputElement>('.tabler-dropdown__menu input[type=checkbox]')
        expect(boxes.length).toBe(3)

        boxes[2].checked = true
        boxes[2].dispatchEvent(new Event('change'))

        const emitted = w.emitted('update:header') as unknown[][]
        expect(emitted[0][0]).toEqual([
            { name: 'name', display: true },
            { name: 'created', display: true },
            { name: 'hidden', display: true },
        ])
        expect(header[2].display).toBe(false)
    })

    it('shows a label in place of the name and still sorts by name', async () => {
        const w = mountHeader({
            header: [
                { name: 'name', label: 'Form', display: true },
                { name: 'channels', label: 'Shared With', display: true, sortable: false },
            ],
            sort: 'created',
        })

        const spans = w.findAll('th').map((th) => th.find('span'))
        expect(spans.map((span) => span.text())).toEqual(['Form', 'Shared With'])

        await spans[1].trigger('click')
        expect(w.emitted('update:sort')).toBeUndefined()
        expect(spans[1].classes()).not.toContain('cursor-pointer')

        await spans[0].trigger('click')
        expect(w.emitted('update:sort')).toEqual([['name']])
    })

    it('renders slotted cells after the columns', () => {
        wrapper = mount(TableHeader, {
            props: { header },
            slots: { default: '<th class="extra" />' },
        })

        const cells = wrapper.findAll('th')
        expect(cells).toHaveLength(3)
        expect(cells[2].classes()).toContain('extra')
    })

    it('offers Export only when allowed', async () => {
        mountHeader()
        await openMenu()
        expect(document.body.querySelector('.tabler-dropdown__menu button')).toBeNull()
        wrapper!.unmount()

        const w = mountHeader({ allowExport: true })
        await openMenu()
        const button = document.body.querySelector<HTMLButtonElement>('.tabler-dropdown__menu button')
        expect(button).not.toBeNull()
        button!.click()
        expect(w.emitted('export')).toHaveLength(1)
    })
})

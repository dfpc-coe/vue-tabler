import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TableFooter from '../components/TableFooter.vue'
import Pager from '../components/Pager.vue'

describe('TablerTableFooter', () => {
    it('shows an empty state without a pager', () => {
        const wrapper = mount(TableFooter, { props: { limit: 10, total: 0 } })
        expect(wrapper.text()).toContain('No entries')
        expect(wrapper.findComponent(Pager).exists()).toBe(false)
    })

    it('shows the visible range of the current page', () => {
        const wrapper = mount(TableFooter, { props: { limit: 10, total: 25, page: 2 } })
        expect(wrapper.text().replace(/\s+/g, ' ')).toContain('21–25 of /25')
    })

    it('hides the pager when everything fits on one page', () => {
        const wrapper = mount(TableFooter, { props: { limit: 10, total: 7 } })
        expect(wrapper.text().replace(/\s+/g, '')).toContain('1–7')
        expect(wrapper.findComponent(Pager).exists()).toBe(false)
    })

    it('emits page and follows the page prop', async () => {
        const wrapper = mount(TableFooter, { props: { limit: 10, total: 25, page: 0 } })

        wrapper.findComponent(Pager).vm.$emit('page', 1)
        expect(wrapper.emitted('page')).toEqual([[1]])

        await wrapper.setProps({ page: 2 })
        expect(wrapper.text().replace(/\s+/g, '')).toContain('21–25')
    })
})

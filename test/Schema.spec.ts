import { describe, expect, it, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Schema from '../components/Schema.vue'

const TABLE_SCHEMA = {
    type: 'object',
    required: ['Shares'],
    properties: {
        Shares: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    ShareId: { type: 'string' },
                    Password: { type: 'string' },
                },
            },
        },
    },
}

function lastEmitted(wrapper: ReturnType<typeof mount>): Record<string, unknown> {
    const events = wrapper.emitted('update:modelValue') || []
    return events[events.length - 1][0] as Record<string, unknown>
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('TablerSchema defaults', () => {
    it('seeds missing keys from the schema default and leaves numbers without one unset', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Name: { type: 'string', default: 'Fred' },
                        Count: { type: 'integer', default: 5 },
                        Ratio: { type: 'number' },
                        Flag: { type: 'boolean', default: true },
                        Tags: { type: 'array', items: { type: 'string' } },
                    },
                },
            },
        })

        await flushPromises()

        const data = lastEmitted(wrapper)
        expect(data).toEqual({ Name: 'Fred', Count: 5, Flag: true, Tags: [] })
        expect('Ratio' in data).toBe(false)
    })

    it('renders integers with a whole number step and numbers with any step', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Count: { type: 'integer' },
                        Ratio: { type: 'number' },
                    },
                },
            },
        })

        await flushPromises()

        const inputs = wrapper.findAll('input[type="number"]')
        expect(inputs.map((i) => i.attributes('step'))).toEqual(['1', 'any'])
    })
})

describe('TablerSchema object tables', () => {
    it('renders an array of objects as a table with one column per property', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Shares: [{ ShareId: 'a', Password: 'x' }, { ShareId: 'b', Password: '' }] },
                schema: TABLE_SCHEMA,
            },
        })

        await flushPromises()

        expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual(['ShareId', 'Password'])
        expect(wrapper.findAll('tbody tr').length).toBe(2)
        expect(wrapper.find('[title="Add Row"]').exists()).toBe(true)
    })

    it('hides the editing controls when disabled', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Shares: [] },
                schema: TABLE_SCHEMA,
                disabled: true,
            },
        })

        await flushPromises()

        expect(wrapper.find('[title="Add Row"]').exists()).toBe(false)
        expect(wrapper.find('.btn-primary').exists()).toBe(false)
    })

    it('adds a row through the row editor modal', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: { Shares: [] },
                schema: TABLE_SCHEMA,
            },
        })

        await flushPromises()
        await wrapper.find('[title="Add Row"]').trigger('click')
        await flushPromises()

        expect(document.body.querySelector('.modal-title')?.textContent).toBe('Row Editor')

        const input = document.body.querySelector('.modal-body input') as HTMLInputElement
        input.value = 'abc'
        input.dispatchEvent(new Event('input'))
        await flushPromises()

        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Shares: [{ ShareId: 'abc' }] })
        expect(document.body.querySelector('.modal-title')).toBeNull()
    })

    it('imports comma or tab separated rows into the table', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: { Shares: [{ ShareId: 'z', Password: '' }] },
                schema: TABLE_SCHEMA,
            },
        })

        await flushPromises()
        await wrapper.find('[title="Import CSV"]').trigger('click')
        await flushPromises()

        const textarea = document.body.querySelector('.modal-body textarea') as HTMLTextAreaElement
        textarea.value = 'a,1\nb, 2\n\n'
        textarea.dispatchEvent(new Event('input'))
        await flushPromises()

        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()
        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({
            Shares: [
                { ShareId: 'z', Password: '' },
                { ShareId: 'a', Password: '1' },
                { ShareId: 'b', Password: '2' },
            ],
        })
    })
})

const UNION_SCHEMA = {
    type: 'object',
    required: ['Source'],
    properties: {
        Source: {
            anyOf: [
                {
                    title: 'Single Map',
                    type: 'object',
                    required: ['Mode', 'MapId'],
                    properties: {
                        Mode: { const: 'Map', type: 'string' },
                        MapId: { type: 'string' },
                    },
                },
                {
                    title: 'Team Account',
                    type: 'object',
                    required: ['Mode', 'TeamId'],
                    properties: {
                        Mode: { const: 'Team', type: 'string' },
                        TeamId: { type: 'string' },
                        Verbose: { type: 'boolean', default: true },
                    },
                },
            ],
        },
    },
}

describe('TablerSchema nested objects', () => {
    it('renders an object property as a nested form and emits the nested value', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Auth: {
                            type: 'object',
                            properties: {
                                Username: { type: 'string' },
                                Remember: { type: 'boolean' },
                            },
                        },
                    },
                },
            },
        })

        await flushPromises()

        const input = wrapper.find('input[type="text"]')
        await input.setValue('fred')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Auth: { Username: 'fred', Remember: false } })
        expect(wrapper.find('textarea').exists()).toBe(false)
    })
})

describe('TablerSchema unions', () => {
    it('seeds the first variant and hides the const discriminator', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: UNION_SCHEMA },
        })

        await flushPromises()

        const select = wrapper.find('select')
        expect(select.findAll('option').map((o) => o.text())).toEqual(['Single Map', 'Team Account'])
        expect((select.element as HTMLSelectElement).value).toBe('Single Map')
        expect(wrapper.findAll('input[type="text"]').length).toBe(1)
        expect(lastEmitted(wrapper)).toEqual({ Source: { Mode: 'Map', MapId: '' } })
    })

    it('selects the variant matching a stored discriminator', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Source: { Mode: 'Team', TeamId: 'abc', Verbose: false } },
                schema: UNION_SCHEMA,
            },
        })

        await flushPromises()

        expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('Team Account')
        expect((wrapper.find('input[type="text"]').element as HTMLInputElement).value).toBe('abc')
    })

    it('resets the value to the new variant when switched', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Source: { Mode: 'Map', MapId: 'xyz' } },
                schema: UNION_SCHEMA,
            },
        })

        await flushPromises()
        await wrapper.find('select').setValue('Team Account')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Source: { Mode: 'Team', TeamId: '', Verbose: true } })
        expect(wrapper.find('input[type="checkbox"]').exists()).toBe(true)
    })

    it('does not treat a nullable anyOf as a union', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Note: { anyOf: [{ type: 'string' }, { type: 'null' }] },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.find('select').exists()).toBe(false)
    })
})

const PRIMITIVE_SCHEMA = {
    type: 'object',
    properties: {
        Name: { type: 'string' },
        Count: { type: 'integer' },
        Ratio: { type: 'number' },
        Flag: { type: 'boolean' },
        Level: { type: 'string', enum: ['low', 'high'] },
        Roles: { type: 'array', uniqueItems: true, items: { type: 'string', enum: ['admin', 'user'] } },
    },
}

describe('TablerSchema editing primitives', () => {
    it('emits typed values for string, integer, number and boolean inputs', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: PRIMITIVE_SCHEMA },
        })

        await flushPromises()

        await wrapper.find('input[type="text"]').setValue('Fred')
        const numbers = wrapper.findAll('input[type="number"]')
        await numbers[0].setValue('3')
        await numbers[1].setValue('1.5')
        await wrapper.find('.form-switch input').setValue(true)
        await flushPromises()

        const data = lastEmitted(wrapper)
        expect(data.Name).toBe('Fred')
        expect(data.Count).toBe(3)
        expect(data.Ratio).toBe(1.5)
        expect(data.Flag).toBe(true)
    })

    it('emits the selected enum option', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: PRIMITIVE_SCHEMA },
        })

        await flushPromises()
        await wrapper.find('select').setValue('high')
        await flushPromises()

        expect(lastEmitted(wrapper).Level).toBe('high')
    })

    it('toggles multi enum options in and out of the array', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: PRIMITIVE_SCHEMA },
        })

        await flushPromises()

        const boxes = wrapper.findAll('.form-check input[type="checkbox"]')
        expect(boxes.length).toBe(2)

        await boxes[0].trigger('change')
        await boxes[1].trigger('change')
        await flushPromises()
        expect(lastEmitted(wrapper).Roles).toEqual(['admin', 'user'])

        await boxes[0].trigger('change')
        await flushPromises()
        expect(lastEmitted(wrapper).Roles).toEqual(['user'])
    })

    it('renders a multi line string as a textarea and keeps newlines', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Name: 'one\ntwo' },
                schema: { type: 'object', properties: { Name: { type: 'string' } } },
            },
        })

        await flushPromises()

        const textarea = wrapper.find('textarea')
        expect(textarea.exists()).toBe(true)
        await textarea.setValue('one\ntwo\nthree')
        await flushPromises()

        expect(lastEmitted(wrapper).Name).toBe('one\ntwo\nthree')
    })

    it('disables every primitive input when disabled', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: PRIMITIVE_SCHEMA, disabled: true },
        })

        await flushPromises()

        const controls = wrapper.findAll('input, select')
        expect(controls.length).toBeGreaterThan(0)
        expect(controls.every((c) => (c.element as HTMLInputElement).disabled)).toBe(true)
    })
})

describe('TablerSchema primitive lists', () => {
    it('renders an array of strings as one text input per entry', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Agencies: ['BVFD', 'KCCAMB'] },
                schema: {
                    type: 'object',
                    properties: {
                        Agencies: { type: 'array', items: { type: 'string' }, description: 'Agency codes' },
                    },
                },
            },
        })

        await flushPromises()

        const inputs = wrapper.findAll('input[type="text"]')
        expect(inputs.map((i) => (i.element as HTMLInputElement).value)).toEqual(['BVFD', 'KCCAMB'])
        expect(wrapper.text()).toContain('Agency codes')

        await inputs[1].setValue('CWVFD')
        await flushPromises()
        expect(lastEmitted(wrapper).Agencies).toEqual(['BVFD', 'CWVFD'])
    })

    it('adds and removes entries', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Agencies: { type: 'array', items: { type: 'string' } },
                    },
                },
            },
        })

        await flushPromises()
        expect(wrapper.findAll('input[type="text"]').length).toBe(0)

        await wrapper.find('[title="Add Entry"]').trigger('click')
        await flushPromises()
        expect(wrapper.findAll('input[type="text"]').length).toBe(1)

        await wrapper.find('input[type="text"]').setValue('SFD')
        await flushPromises()
        expect(lastEmitted(wrapper).Agencies).toEqual(['SFD'])

        await wrapper.find('[title="Remove Entry"]').trigger('click')
        await flushPromises()
        expect(lastEmitted(wrapper).Agencies).toEqual([])
    })

    it('emits typed values for number and boolean lists', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Ports: [80], Flags: [false] },
                schema: {
                    type: 'object',
                    properties: {
                        Ports: { type: 'array', items: { type: 'integer' } },
                        Flags: { type: 'array', items: { type: 'boolean' } },
                    },
                },
            },
        })

        await flushPromises()

        await wrapper.find('input[type="number"]').setValue('443')
        await wrapper.find('.form-switch input').setValue(true)
        await flushPromises()

        const data = lastEmitted(wrapper)
        expect(data.Ports).toEqual([443])
        expect(data.Flags).toEqual([true])
    })

    it('leaves enum arrays to the multi enum control', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Roles: { type: 'array', uniqueItems: true, items: { type: 'string', enum: ['admin', 'user'] } },
                    },
                },
            },
        })

        await flushPromises()
        expect(wrapper.find('[title="Add Entry"]').exists()).toBe(false)
    })
})

const DEFAULT_SCHEMA = {
    type: 'object',
    properties: {
        Name: { type: 'string', default: 'Fred' },
        Count: { type: 'integer', default: 5 },
        Level: { type: 'string', enum: ['low', 'high'], default: 'high' },
        Tags: { type: 'array', items: { type: 'string' }, default: ['a'] },
        Kind: { type: 'string', const: 'thing' },
        Auth: {
            type: 'object',
            properties: {
                Remember: { type: 'boolean', default: true },
                Username: { type: 'string' },
            },
        },
    },
}

describe('TablerSchema applying default values', () => {
    it('keeps existing values and only fills missing keys', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Name: 'Bob', Tags: [] },
                schema: DEFAULT_SCHEMA,
            },
        })

        await flushPromises()

        const data = lastEmitted(wrapper)
        expect(data.Name).toBe('Bob')
        expect(data.Tags).toEqual([])
        expect(data.Count).toBe(5)
        expect(data.Level).toBe('high')
    })

    it('seeds a root level const and hides it from the form', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: DEFAULT_SCHEMA },
        })

        await flushPromises()

        expect(lastEmitted(wrapper).Kind).toBe('thing')
        expect(wrapper.findAll('label').map((l) => l.text())).not.toContain('Kind')
    })

    it('seeds nested object defaults through the nested form', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema: DEFAULT_SCHEMA },
        })

        await flushPromises()

        expect(lastEmitted(wrapper).Auth).toEqual({ Remember: true })
    })

    it('clones array defaults so edits do not leak back into the schema', async () => {
        const schema = JSON.parse(JSON.stringify(DEFAULT_SCHEMA))
        const wrapper = mount(Schema, {
            props: { modelValue: {}, schema },
        })

        await flushPromises()

        const tags = lastEmitted(wrapper).Tags as string[]
        expect(tags).toEqual(['a'])
        tags.push('b')
        expect(schema.properties.Tags.default).toEqual(['a'])
    })

    it('applies defaults again when the parent replaces the model value', async () => {
        const wrapper = mount(Schema, {
            props: { modelValue: { Name: 'Bob' }, schema: DEFAULT_SCHEMA },
        })

        await flushPromises()
        await wrapper.setProps({ modelValue: { Name: 'Zed' } })
        await flushPromises()

        const data = lastEmitted(wrapper)
        expect(data.Name).toBe('Zed')
        expect(data.Count).toBe(5)
        expect(data.Kind).toBe('thing')
    })

    it('applies defaults for properties added when the schema changes', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: { type: 'object', properties: { Name: { type: 'string' } } },
            },
        })

        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({})

        await wrapper.setProps({
            schema: {
                type: 'object',
                required: ['Name'],
                properties: {
                    Name: { type: 'string' },
                    Count: { type: 'integer', default: 7 },
                },
            },
        })
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Name: '', Count: 7 })
        expect(wrapper.find('.text-red').exists()).toBe(true)
    })

    it('re-detects the union variant when the parent replaces the model value', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Source: { Mode: 'Map', MapId: 'x' } },
                schema: UNION_SCHEMA,
            },
        })

        await flushPromises()
        expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('Single Map')

        await wrapper.setProps({ modelValue: { Source: { Mode: 'Team', TeamId: 't' } } })
        await flushPromises()

        expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('Team Account')
        expect(lastEmitted(wrapper)).toEqual({ Source: { Mode: 'Team', TeamId: 't', Verbose: true } })
    })

    it('renders a property with an @widget hint through its slot and takes the slot update', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Type: { type: 'string', default: 'a-f-G', '@widget': 'type' },
                        Icon: { type: 'string', '@widget': 'icon' },
                    },
                },
            },
            slots: {
                'widget-type': `<template #widget-type='{ field, modelValue, update }'>
                    <button class='widget' :data-field='field' @click='update("a-h-G")'>{{ modelValue }}</button>
                </template>`,
            },
        })

        await flushPromises()

        const widget = wrapper.get('button.widget')
        expect(widget.attributes('data-field')).toBe('Type')
        expect(widget.text()).toBe('a-f-G')
        expect(wrapper.findAll('input').length).toBe(1)

        await widget.trigger('click')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Type: 'a-h-G' })
    })
})

describe('TablerSchema required properties', () => {
    it('tells a widget slot whether its property is required', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    required: ['Type'],
                    properties: {
                        Type: { type: 'string', '@widget': 'flag' },
                        Other: { type: 'string', '@widget': 'flag' },
                    },
                },
            },
            slots: {
                'widget-flag': `<template #widget-flag='{ field, required }'>
                    <span class='widget'>{{ field }}:{{ required }}</span>
                </template>`,
            },
        })

        await flushPromises()

        expect(wrapper.findAll('.widget').map((w) => w.text())).toEqual(['Type:true', 'Other:false'])
    })

    it('renders a required nested object that has a required list of its own', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    required: ['Auth'],
                    properties: {
                        Auth: {
                            type: 'object',
                            required: ['User'],
                            properties: { User: { type: 'string' }, Note: { type: 'string' } },
                        },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.findAll('input')).toHaveLength(2)
        expect(wrapper.findAll('.text-red')).toHaveLength(2)
        expect(lastEmitted(wrapper)).toEqual({ Auth: { User: '' } })
    })

    it('does not mark an optional nested object as required for its own required list', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Auth: { type: 'object', required: ['User'], properties: { User: { type: 'string' } } },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.findAll('.text-red')).toHaveLength(1)
    })

    it('leaves the schema it was given untouched', async () => {
        const schema = {
            type: 'object',
            required: ['Name'],
            properties: { Name: { type: 'string' } },
        }
        const copy = JSON.parse(JSON.stringify(schema))

        mount(Schema, { props: { modelValue: {}, schema } })
        await flushPromises()

        expect(schema).toEqual(copy)
    })
})

describe('TablerSchema empty values', () => {
    it('renders null arrays, objects and strings without a value', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { List: null, Auth: null, Name: null, Count: null },
                schema: {
                    type: 'object',
                    properties: {
                        List: { type: 'array', items: { type: 'string' } },
                        Auth: { type: 'object', properties: { User: { type: 'string' } } },
                        Name: { type: 'string' },
                        Count: { type: 'integer' },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.findAll('input').map((i) => (i.element as HTMLInputElement).value)).toEqual(['', '', ''])
        expect(lastEmitted(wrapper)).toEqual({ List: [], Auth: {}, Name: null, Count: null })
    })

    it('renders without a model value', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: undefined,
                schema: { type: 'object', properties: { Name: { type: 'string', default: 'Fred' } } },
            },
        })

        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Name: 'Fred' })

        await wrapper.setProps({ modelValue: null })
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Name: 'Fred' })
    })

    it('drops a number from the value when its input is cleared', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Count: 5 },
                schema: { type: 'object', properties: { Count: { type: 'integer' } } },
            },
        })

        await flushPromises()
        await wrapper.find('input').setValue('')
        await flushPromises()

        expect(JSON.parse(JSON.stringify(lastEmitted(wrapper)))).toEqual({})
        expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
    })

    it('adds a number list entry as a number', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: { type: 'object', properties: { Ports: { type: 'array', items: { type: 'integer' } } } },
            },
        })

        await flushPromises()
        await wrapper.find('[title="Add Entry"]').trigger('click')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Ports: [0] })
    })
})

describe('TablerSchema editing in place', () => {
    it('keeps a multi line string in its textarea when it is edited down to one line', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: { Note: 'one\ntwo' },
                schema: { type: 'object', properties: { Note: { type: 'string' } } },
            },
        })

        await flushPromises()

        const textarea = wrapper.find('textarea')
        ;(textarea.element as HTMLTextAreaElement).focus()
        await textarea.setValue('one')
        await flushPromises()

        expect(wrapper.find('textarea').element).toBe(textarea.element)
        expect(document.activeElement).toBe(textarea.element)
        expect(lastEmitted(wrapper)).toEqual({ Note: 'one' })

        wrapper.unmount()
    })

    it('does not reload when the parent hands back the value it emitted', async () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const wrapper: any = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: { Auth: { User: 'a' } },
                schema: {
                    type: 'object',
                    properties: { Auth: { type: 'object', properties: { User: { type: 'string' } } } },
                },
                'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value }),
            },
        })

        await flushPromises()

        const input = wrapper.find('input')
        ;(input.element as HTMLInputElement).focus()

        for (const text of ['ab', 'abc', 'abcd']) {
            await input.setValue(text)
            await flushPromises()
        }

        expect(wrapper.find('input').element).toBe(input.element)
        expect(document.activeElement).toBe(input.element)
        expect(lastEmitted(wrapper)).toEqual({ Auth: { User: 'abcd' } })

        wrapper.unmount()
    })

    it('imports CSV cells as the type of their column', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Rows: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    Name: { type: 'string' },
                                    Port: { type: 'integer' },
                                    Secure: { type: 'boolean' },
                                },
                            },
                        },
                    },
                },
            },
        })

        await flushPromises()
        await wrapper.find('[title="Import CSV"]').trigger('click')
        await flushPromises()

        const textarea = document.body.querySelector('.modal-body textarea') as HTMLTextAreaElement
        textarea.value = 'a,80,true\nb,x,no'
        textarea.dispatchEvent(new Event('input'))
        await flushPromises()

        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()
        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({
            Rows: [
                { Name: 'a', Port: 80, Secure: true },
                { Name: 'b', Port: 'x', Secure: false },
            ],
        })
    })
    it('imports quoted CSV cells and skips a header row', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Icons: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    Query: { type: 'string' },
                                    Type: { type: 'string' },
                                    Icon: { type: 'string' },
                                },
                            },
                        },
                    },
                },
            },
        })

        await flushPromises()
        await wrapper.find('[title="Import CSV"]').trigger('click')
        await flushPromises()

        const textarea = document.body.querySelector('.modal-body textarea') as HTMLTextAreaElement
        textarea.value = [
            '"Query","Type","Icon"',
            '"$contains(description, /alarm, ?fire/i)","1003","set/Fire/Fire Alarm"',
            '"name = ""a"" and b","","multi',
            'line"',
            'plain , 7 ,"  kept  "',
        ].join('\r\n')
        textarea.dispatchEvent(new Event('input'))
        await flushPromises()

        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()
        ;(document.body.querySelector('.modal-body .btn-primary') as HTMLElement).click()
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({
            Icons: [
                { Query: '$contains(description, /alarm, ?fire/i)', Type: '1003', Icon: 'set/Fire/Fire Alarm' },
                { Query: 'name = "a" and b', Type: '', Icon: 'multi\nline' },
                { Query: 'plain', Type: '7', Icon: '  kept  ' },
            ],
        })

        wrapper.unmount()
    })
})

describe('TablerSchema nested widgets', () => {
    const WIDGET = `<template #widget-type='{ field, update }'>
        <button class='widget' :data-field='field' @click='update("picked")' />
    </template>`

    it('renders @widget hints of nested objects and unions through the slot', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Top: { type: 'string', '@widget': 'type' },
                        Style: { type: 'object', properties: { Inner: { type: 'string', '@widget': 'type' } } },
                        Source: {
                            anyOf: [
                                { type: 'object', properties: { Mode: { const: 'a' }, Deep: { type: 'string', '@widget': 'type' } } },
                                { type: 'object', properties: { Mode: { const: 'b' } } },
                            ],
                        },
                    },
                },
            },
            slots: { 'widget-type': WIDGET },
        })

        await flushPromises()

        const widgets = wrapper.findAll('button.widget')
        expect(widgets.map((w) => w.attributes('data-field'))).toEqual(['Top', 'Inner', 'Deep'])

        await widgets[1].trigger('click')
        await flushPromises()

        expect((lastEmitted(wrapper).Style as Record<string, unknown>).Inner).toBe('picked')
    })

    it('renders @widget hints inside of the row editor', async () => {
        const wrapper = mount(Schema, {
            attachTo: document.body,
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Rows: {
                            type: 'array',
                            items: { type: 'object', properties: { Kind: { type: 'string', '@widget': 'type' } } },
                        },
                    },
                },
            },
            slots: { 'widget-type': WIDGET },
        })

        await flushPromises()
        await wrapper.find('[title="Add Row"]').trigger('click')
        await flushPromises()

        expect(document.body.querySelector('.modal-body button.widget')?.getAttribute('data-field')).toBe('Kind')
    })
})

describe('TablerSchema schemas without a root type', () => {
    it('seeds and renders a schema that only has properties', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: { properties: { Tags: { type: 'array', items: { type: 'string' } } } },
            },
        })

        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Tags: [] })
        expect(wrapper.find('label').text()).toBe('Tags')
    })
})

describe('TablerSchema optional values', () => {
    const schema = {
        type: 'object',
        required: ['Size'],
        properties: {
            Color: { type: 'string', enum: ['red', 'blue'] },
            Size: { type: 'string', enum: ['s', 'm'] },
            Note: { type: 'string', minLength: 3 },
        },
    }

    it('leaves untouched optional dropdowns and text out of the value', async () => {
        const wrapper = mount(Schema, { props: { modelValue: {}, schema } })

        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({})
    })

    it('offers an empty option on an optional dropdown only and drops the value when it is picked', async () => {
        const wrapper = mount(Schema, { props: { modelValue: { Color: 'red', Size: 's' }, schema } })

        await flushPromises()

        const [color, size] = wrapper.findAll('select')
        expect(color.findAll('option').map((o) => o.text())).toEqual(['', 'red', 'blue'])
        expect(size.findAll('option').map((o) => o.text())).toEqual(['s', 'm'])

        await color.setValue('blue')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ Color: 'blue', Size: 's' })

        await color.setValue('')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ Size: 's' })
    })

    it('drops an optional text value when it is emptied', async () => {
        const wrapper = mount(Schema, { props: { modelValue: { Size: 's' }, schema } })

        await flushPromises()

        const note = wrapper.find('input')
        await note.setValue('hello')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ Size: 's', Note: 'hello' })

        await note.setValue('')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ Size: 's' })
    })
})

describe('TablerSchema $ref and nullable types', () => {
    it('renders a local $ref as the type it points at', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    $defs: {
                        Count: { type: 'integer', default: 2 },
                        Point: { type: 'object', properties: { Lat: { $ref: '#/$defs/Count' } } },
                    },
                    properties: {
                        Count: { $ref: '#/$defs/Count' },
                        Point: { $ref: '#/$defs/Point' },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.find('textarea').exists()).toBe(false)
        expect(wrapper.findAll('input[type="number"]')).toHaveLength(2)
        expect(lastEmitted(wrapper)).toEqual({ Count: 2, Point: { Lat: 2 } })
    })

    it('leaves a recursive $ref in place', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    $defs: {
                        Node: { type: 'object', properties: { Name: { type: 'string' }, Child: { $ref: '#/$defs/Node' } } },
                    },
                    properties: { Root: { $ref: '#/$defs/Node' } },
                },
            },
        })

        await flushPromises()

        expect(wrapper.text()).toContain('Name')
        expect(wrapper.text()).toContain('Child')
        expect(wrapper.findAll('textarea')).toHaveLength(1)
    })

    it('renders nullable types as the type they wrap and keeps them unset', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Count: { type: ['number', 'null'] },
                        Age: { anyOf: [{ type: 'integer' }, { type: 'null' }] },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.find('textarea').exists()).toBe(false)

        const inputs = wrapper.findAll('input[type="number"]')
        expect(inputs).toHaveLength(2)
        expect(wrapper.emitted('update:modelValue')?.length || 0).toBeLessThanOrEqual(1)

        await inputs[1].setValue('4')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ Age: 4 })
    })
})

describe('TablerSchema raw JSON values', () => {
    it('edits an object without properties as JSON', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Meta: { a: 1 } },
                schema: { type: 'object', properties: { Meta: { type: 'object' } } },
            },
        })

        await flushPromises()

        const textarea = wrapper.find('textarea')
        expect(JSON.parse((textarea.element as HTMLTextAreaElement).value)).toEqual({ a: 1 })

        await textarea.setValue('{ "a": 1, "b": ')
        await flushPromises()
        expect(wrapper.text()).toContain('Invalid JSON')
        expect(lastEmitted(wrapper)).toEqual({ Meta: { a: 1 } })

        await textarea.setValue('{ "a": 1, "b": 2 }')
        await flushPromises()
        expect(wrapper.text()).not.toContain('Invalid JSON')
        expect(lastEmitted(wrapper)).toEqual({ Meta: { a: 1, b: 2 } })

        await textarea.setValue('[1]')
        await flushPromises()
        expect(wrapper.text()).toContain('Must be a JSON object')
        expect(lastEmitted(wrapper)).toEqual({ Meta: { a: 1, b: 2 } })
    })

    it('keeps the entries of an array without items', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { List: ['a', 'b'] },
                schema: { type: 'object', properties: { List: { type: 'array' } } },
            },
        })

        await flushPromises()

        const textarea = wrapper.find('textarea')
        expect(JSON.parse((textarea.element as HTMLTextAreaElement).value)).toEqual(['a', 'b'])

        await textarea.setValue('["a", "b", 3]')
        await flushPromises()
        expect(lastEmitted(wrapper)).toEqual({ List: ['a', 'b', 3] })
    })
})

describe('TablerSchema schema changes', () => {
    it('drops the values of properties the new schema does not have', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { A: 'x', Extra: 1 },
                schema: { type: 'object', properties: { A: { type: 'string' }, B: { type: 'string' } } },
            },
        })

        await flushPromises()

        await wrapper.setProps({
            schema: { type: 'object', required: ['C'], properties: { B: { type: 'string' }, C: { type: 'string' } } },
        })
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Extra: 1, C: '' })
    })
})

describe('TablerSchema union detection', () => {
    it('picks the variant matching every const when variants share one', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Shape: { Version: 1, Kind: 'b' } },
                schema: {
                    type: 'object',
                    properties: {
                        Shape: {
                            oneOf: [
                                { type: 'object', title: 'A', properties: { Version: { const: 1 }, Kind: { const: 'a' } } },
                                { type: 'object', title: 'B', properties: { Version: { const: 1 }, Kind: { const: 'b' } } },
                            ],
                        },
                    },
                },
            },
        })

        await flushPromises()

        expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('B')
    })
})

describe('TablerSchema number lists', () => {
    it('keeps a number in the list when its input is cleared', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: { Nums: [5, 6] },
                schema: { type: 'object', properties: { Nums: { type: 'array', items: { type: 'number' } } } },
            },
        })

        await flushPromises()

        await wrapper.find('input').setValue('')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ Nums: [0, 6] })
    })
})

describe('TablerSchema string formats', () => {
    it('renders the native input of a format and a text input otherwise', async () => {
        const wrapper = mount(Schema, {
            props: {
                modelValue: {},
                schema: {
                    type: 'object',
                    properties: {
                        Day: { type: 'string', format: 'date' },
                        When: { type: 'string', format: 'date-time' },
                        Mail: { type: 'string', format: 'email' },
                        Site: { type: 'string', format: 'uri' },
                        Other: { type: 'string', format: 'uuid' },
                    },
                },
            },
        })

        await flushPromises()

        expect(wrapper.findAll('input').map((i) => i.attributes('type'))).toEqual([
            'date', 'datetime-local', 'email', 'url', 'text',
        ])
    })

    it('stores a date-time as an ISO string and shows it in local time', async () => {
        const stored = '2026-12-21T17:30:00.000Z'
        const date = new Date(stored)
        const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

        const wrapper = mount(Schema, {
            props: {
                modelValue: { When: stored },
                schema: { type: 'object', properties: { When: { type: 'string', format: 'date-time' } } },
            },
        })

        await flushPromises()

        const input = wrapper.find('input')
        expect((input.element as HTMLInputElement).value).toBe(local)

        await input.setValue('2026-12-22T08:15')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({ When: new Date('2026-12-22T08:15').toISOString() })

        await input.setValue('')
        await flushPromises()

        expect(lastEmitted(wrapper)).toEqual({})
    })
})

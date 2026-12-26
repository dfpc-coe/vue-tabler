# CHANGELOG

## Emoji Cheatsheet
- :pencil2: doc updates
- :bug: when fixing a bug
- :rocket: when making general improvements
- :white_check_mark: when adding tests
- :arrow_up: when upgrading dependencies
- :tada: when adding new features

## Version History

### Pending

### v6.5.3 - 2026-12-25

- :bug: `TablerMarkdown` only keeps the elements, attributes and inline style properties that formatted text needs. `<style>` blocks, media elements, `id`, `data-*` and `aria-*` attributes, classes other than `language-*`, and style values that load a URL or move content with a transform or negative margin are removed. Links are given `rel="noopener noreferrer"`
- :bug: `TablerMarkdown` renders HTML from an allowlist of Markdown elements & attributes, dropping inline styles, ids, `data-*`/`aria-*` attributes and classes other than `language-*`

### v6.5.2 - 2026-12-25

- :bug: `TablerMarkdown` removes form controls and positioning styles from rendered HTML

### v6.5.1 - 2026-12-21

- :rocket: `TablerSchema` `widget-<name>` slots receive `required`

### v6.5.0 - 2026-12-21

- :tada: `TablerSchema` renders string properties with a `date`, `date-time`, `email` or `uri` format as the matching native input - a `date-time` is stored as an ISO 8601 UTC string and edited in local time
- :bug: `TablerSchema` renders a schema that has `properties` but no root `type`
- :bug: `TablerSchema` no longer seeds optional text & dropdown properties with `""` - they stay unset, an optional dropdown gains an empty option and an optional text value is dropped when emptied
- :bug: `TablerSchema` inlines local `$ref`s and renders nullable types (`type: [T, "null"]` or an `anyOf`/`oneOf` with `null`) as the type they wrap
- :bug: `TablerSchema` edits objects without `properties` and arrays it has no inputs for as JSON instead of overwriting them
- :bug: `TablerSchema` drops the values of properties removed by a schema change
- :bug: `TablerSchema` picks the union variant matching the most `const` properties
- :bug: `TablerSchema` number lists keep an entry as `0` when its input is cleared

### v6.4.0 - 2026-12-11

- :tada: `TablerCSV` import modal - drop, browse or paste a CSV, map its columns & preview the rows before they are imported
- :bug: `TablerSchema` CSV import honours quoted cells and skips a header row

### v6.3.1 - 2026-12-11

- :rocket: `TablerSchema` Row Editor and Import CSV modals open at `lg` size

### v6.3.0 - 2026-12-09

- :rocket: Clicking the currently sorted `TablerTableHeader` column flips the sort order

### v6.2.2 - 2026-12-08

- :bug: A swipeable `TablerModal` no longer starts a drag on a press on a `role="button"` control in a swipe handle, such as a `TablerIconButton`, so a mouse click on it reaches the control

### v6.2.1 - 2026-12-02

- :rocket: `TablerTableHeader` columns accept a `label` shown in place of the name and `sortable: false`, and the default slot adds extra header cells after the columns

### v6.2.0 - 2026-12-02

- :tada: Add `TablerTableHeader` - a sortable `<thead>` with a column visibility menu and optional Export action
- :tada: Add `TablerTableFooter` - visible row range alongside a `TablerPager`

### v6.1.0 - 2026-11-29

- :rocket: Allow TablerInlineAlerts to be dismissable

### v6.0.0 - 2026-11-26

- :rocket: `TablerSchema` passes `widget-<name>` slots on to nested object, union, object list and row editor forms, so an `@widget` hint is honoured at any depth
- :rocket: `TablerSchema` CSV import converts `number`, `integer` and `boolean` columns to their schema type instead of storing every cell as a string
- :rocket: `TablerSchema` keeps a string property that held a line break when loaded as a textarea of at least 2 rows while it is edited
- :bug: `TablerSchema` reads `required` from the schema's `required` array without cloning and mutating the schema, and no longer throws when `modelValue` is `null` or `undefined`
- :bug: `TablerSchema` replaces a `null` array, object or union value with an empty value of the right shape - previously only `undefined` keys were seeded
- :bug: `TablerSchema` adds `0` rather than an empty string when appending to a `number` or `integer` list
- :rocket: `TablerSchemaBuilder` reloads when `modelValue` is replaced by the parent - previously the schema was only read on mount
- :rocket: `TablerSchemaBuilder` keeps top-level schema keys it does not edit (`title`, `description`, `additionalProperties`, etc) instead of dropping them on the first change
- :bug: `TablerSchemaBuilder` rejects a field name already used by another field, which previously overwrote the earlier property
- :bug: `TablerSchemaBuilder` gives its type menu a unique id and scopes its `.opt:hover` style so it no longer leaks into the host app
- :rocket: `TablerInput` accepts a `null` `modelValue` and renders it as an empty input
- :bug: `TablerInput` emits `undefined` when a `number` or `integer` input is cleared - previously an empty input emitted `0`
- :bug: `TablerInput` with `type='integer'` reports `Must be an integer!` for decimals and trailing text instead of silently truncating them
- :bug: A multiline `TablerInput` emits `submit` on `Ctrl+Enter` or `Cmd+Enter` only, so `Enter` can add a line break without submitting
- :bug: `TablerInput` password toggle and search clear no longer follow their `href='#'` link
- :bug: `TablerEnum` emits its `default` on mount when `modelValue` is empty, so the model matches the option shown
- :bug: `TablerRange` emits on every input that differs from `modelValue` - previously dragging back to a value the parent had since changed emitted nothing
- :bug: `TablerColour` matches hex values case-insensitively and no longer emits `undefined` for a colour outside the palette
- :bug: `TablerTimeZone` corrects `America/Anguilla` and `Pacific/Guam`, and adds `UTC`
- :bug: `TablerFileInput` `modelValue` is now optional
- :bug: `TablerUploadLogo` uses `TablerFileInput` and no longer throws when the file picker is cancelled
- :rocket: `TablerDropdown` repositions its teleported menu on scroll and resize while open, attaches its document listeners only while open, and uses `useId()` for a stable id
- :bug: A disabled `TablerIconButton` swallows clicks, leaves the tab order and sets `aria-disabled`
- :bug: `TablerRefreshButton` is disabled while `loading`
- :bug: `TablerDelete` emits `delete` once per confirmation, ignoring further clicks while loading
- :bug: `TablerNone` emits `create` only when the button is clicked, not the row around it
- :bug: `TablerPillGroup` defaults `name` to a per-instance value so two groups without a `name` no longer share one radio group
- :bug: `TablerBytes` adds `PB`, clamps larger values to it and renders `0 B` for negative, fractional or non-finite input instead of `undefined`
- :bug: `TablerEpoch` & `TablerEpochRange` read numeric strings as epoch milliseconds and render `Invalid Date` rather than throwing on an unparseable date
- :bug: `TablerSlidedown` hover border uses `--tblr-primary` - the `--tblr-primary-rgb` triplet was not a valid colour
- :white_check_mark: Add `TablerBreadCrumb`, `TablerInput`, `TablerUploadLogo`, display component and input component tests, and extend the `TablerSchema`, `TablerSchemaBuilder`, `TablerDropdown`, `TablerDelete`, `TablerIconButton` & `TablerPillGroup` tests

### v5.14.0 - 2026-11-25

- :tada: `TablerModal` gains a `swipeable` prop that anchors it to the bottom of the screen and lets it be dragged down by a grabber, or any slotted element marked `data-modal-swipe`. The `height` model (`v-model:height`) follows the drag as a fraction of the full height and is exposed to slotted content as `--tblr-modal-sheet`. A slow release leaves the modal where it is, while a flick keeps its momentum and springs on to `minHeight` (default `0.5`) or back to full height. Below full height the backdrop blur is dropped and the page behind the modal can be interacted with. Below `minHeight` the modal fades in proportion to its height, and on release slides away before `close` is emitted
- :white_check_mark: Add `TablerModal` swipe tests

### v5.13.0 - 2026-11-25

- :tada: Add `TablerConfirm`, a non-destructive counterpart to `TablerDelete` with the same `displaytype` modes and `open` model, plus `heading` & `description` props and a default slot for the confirmation body
- :white_check_mark: Add `TablerConfirm` tests

### v5.12.0 - 2026-11-23

- :tada: `TablerDelete` gains an `open` model (`v-model:open`) and a `displaytype='none'` mode that renders no trigger, so the confirmation can be opened from elsewhere and closed by the parent once its delete completes
- :bug: `TablerDelete` resets its loading state and `match` input whenever the confirmation closes - previously a reopened confirmation kept its spinner
- :pencil2: A `TablerDelete` inside a `TablerDropdown` never emits `delete`, as the click on the teleported confirmation closes the menu and unmounts it first - use a plain menu item with `displaytype='none'` and `v-model:open` instead
- :white_check_mark: Add `TablerDelete` tests

### v5.11.0 - 2026-11-23

- :tada: `TablerIconButton` gains a `bordered` prop that draws it as an outlined button and an `active` prop that fills it with the primary color and sets `aria-pressed` for use as a toggle
- :bug: `TablerDropdown` handles `Escape` and arrow keys on the teleported menu and stops them propagating so Bootstrap's `.dropdown-menu` keydown handler never runs against a menu without a `data-bs-toggle` trigger (previously threw `this._element is undefined` when pressing `Escape` inside a dropdown input)
- :bug: `TablerBadge` text now defaults to `var(--tblr-body-color)` instead of white so badges stay legible in light mode

### v5.10.0 - 2026-10-18

- :tada: `TablerSchema` renders a property carrying an `@widget` hint through a `widget-<name>` scoped slot (`field`, `property`, `modelValue`, `disabled`, `update`) when the parent provides one, falling back to the input implied by the property type otherwise

### v5.9.0 - 2026-10-13

- :bug: `TablerSchema` renders an array of strings, numbers or booleans as a list of inline inputs with add & remove controls - previously each entry was an empty `Entry N` box as the item schema has no properties to recurse into
- :white_check_mark: Add `TablerSchema` primitive list tests

### v5.8.0 - 2026-09-21

- :tada: Add a `dismissable` prop to `TablerModal`, off by default, that emits `close` when the backdrop is clicked
- :white_check_mark: Add `TablerModal` tests

### v5.7.0 - 2026-09-18

- :tada: Add `TablerMarkdownEditor`, a WYSIWYG Markdown editor built on Tiptap with a formatting toolbar & table editing. It is `v-model`'d with a Markdown string, emits `submit` on `Ctrl/Cmd+Enter` and is exported as an async component so ProseMirror is only loaded when an editor is first rendered
- :rocket: `TablerMarkdownEditor` never reports a change for a document that was only opened or was edited back to where it started, keeps bare URLs, `&`, `<`, `>` & intraword `_` readable as plain text and escapes a `|` typed into a table cell
- :tada: Add a `breaks` prop to `TablerMarkdown` to keep single line breaks inside of paragraphs without rendering the newlines between blocks as `autowrap` does
- :rocket: `TablerMarkdown` & `TablerMarkdownEditor` share a `tabler-markdown` stylesheet, including table styles, so Markdown looks the same read as it does edited
- :white_check_mark: Add `TablerMarkdownEditor` tests

### v5.6.0 - 2026-09-15

- :white_check_mark: Add `TablerSchema` tests for editing every primitive input type and for default, const and nested default seeding across model and schema changes
- :white_check_mark: Collect v8 test coverage with `npm run test:coverage` and upload it to Codecov from the Test workflow
- :tada: Render a `type: object` property in `TablerSchema` as a nested form instead of a raw textarea
- :tada: Render an `anyOf`/`oneOf` of object shapes in `TablerSchema` with a variant picker, seeding `const` discriminators and resetting the value when the variant changes

### v5.5.0

- :tada: Render an array of objects in `TablerSchema` as a table with a row editor modal, CSV import and clear, matching the CloudTAK Layer Environment form
- :rocket: Seed missing `TablerSchema` values from the JSON Schema `default` and leave numbers without a default unset instead of an empty string
- :rocket: Add a `step` prop to `TablerInput`, set to `1` for integer and `any` for number fields by `TablerSchema`
- :bug: Fix `TablerSchema` self reference for nested arrays and crash when adding to an array without `items`

### v5.4.0

- :tada: Add a Multiple Choice field to `TablerSchemaBuilder`, built as an array of enum strings and rendered by `TablerSchema` as a checkbox group via the new `TablerMultiEnum` input
- :rocket: Use human readable field type names in `TablerSchemaBuilder` (Text, Dropdown, Toggle, Number, Whole Number) instead of raw JSON Schema types, with a matching icon per type
- :bug: Shift a `TablerDropdown` menu up to stay within the viewport instead of shrinking it into a scrolling panel when the trigger sits near the bottom of the screen
- :tada: Add an `advanced` scoped slot to `TablerAlert` and `TablerError` to customize how the error body is rendered
- :rocket: Wrap long lines in the `TablerAlert` Advanced body

### v5.3.0

- :arrow_up: Update all Core Deps

### v5.2.1

- :bug: Ensure Input Error border is shown consistently

### v5.2.0

- :rocket: Allow setting custom Delete title

### v5.1.0

- :bug: TablerSlidedown: `clickAnywhereExpand` no longer collapses an expanded slidedown - collapse is explicit via the arrow control (or opt-in via `clickAnywhereCollapse`)

### v5.0.1

- :bug: TablerSlidedown: reset wrapper scroll on expand so content focused while collapsed (ie autofocused inputs) cannot leave the top of the expanded content cut off
- :bug: TablerSlidedown: release the measured max-height once the expand transition completes so content that grows after expansion (async lists etc.) is not clipped

### v5.0.0

- :rocket: Remove `TablerList` as it used an outdated `window.std` requirement for fetching data

### v4.29.3

- :bug: Fix incorrect border when using pre or post icons in TablerInput

### v4.29.2

- :bug: Upstream styling of label dropdowns

### v4.29.1

- :bug: Fix tests

### v4.29.0

- :rocket: Introduce additional TablerBadge props including hover

### v4.27.0

- :tada: Introduce `TablerUploadLogo` component

### v4.26.1

- :bug: Fix Lint Errors

### v4.26.0

- :rocket: Smarter Dropdown Positioning

### v4.25.1

- :rocket: Allow Dropdown strategy to be specified via prop

### v4.25.0

- :rocket: Update Core Deps

### v4.24.0

- :tada: Add `icon` slot to `TablerInlineAlert`

### v4.23.1

- :bug: Add sanitize helper fn

### v4.23.0

- :pencil2: Add GH Release system

### v4.22.0

- :rocket: Migrate to more modern `marked` instead of `showdown`

### v4.20.0

- :bug: Fix hover state

### v4.19.1

- :bug: Fix `TablerBorder` `tools` slot not appearing on hover when scoped CSS selector matched the wrong element

### v4.19.0

- :rocket: Simplify `TablerBorder` to expose a generic `tools` slot for hover-revealed actions; remove edit-specific props and slots
### v4.17.0

- :rocket: `TablerBorder` now supports `background`, `editable`, `editing`, `editAriaLabel` props plus `actions` and `editor` slots and an `edit` event for inline edit container patterns

### v4.16.1

- :rocket: Update Core Deps

### v4.16.0

- :tada: Add `TablerBorder` component for bordered card sections

### v4.16.0 - 2026-04-23

- :tada: Add Tabler Border Component

### v4.15.0 - 2026-04-20

- :rocket: Click anywhere collapse

### v4.14.0 - 2026-04-19

- :rocket: Add ability to turn off border

### v4.13.0

- :tada: Add PillGroup Component

### v4.12.1

- :rocket: Additional Light mode improvements

### v4.12.0

- :rocket: Light mode support for TablerIconButton and TablerInput

### v4.11.3

- :bug: GH Actions Updates

### v4.11.2

- :bug: TS@6 Compatibility

### v4.11.1

- :arrow_up: Move typescript-eslint to dev deps

### v4.11.0

- :rocket: Improved Dropdown Style

### v4.10.1

- :arrow_up: Update Core Deps

### v4.10.0

- :rocket: Improve Blur styling of TablerInput component
- :rocket: Improve Error styling of TablerInput component
- :rocket: Imrpove Error Blur styling of TablerInput component

### v4.9.0

- :tada: Introduce Tabler Badge

### v4.8.0

- :rocket: Allow setting button colour via prop

### v4.7.0

- :arrow_up: Remove Babel
- :bug: Fix paging bugs in TablerPager
- :white_check_mark: Add tests for TablerPager

### v4.6.0

- :arrow_up: Update VueRouter Peer Dependency

### v4.5.1

- :arrow_up: Update Core Deps

### v4.5.0

- :rocket: Improve prop lifestyle in TablerSchema

### v4.4.1

- :arrow_up: Update Core Deps

### v4.4.0

- :rocket: Allow overriding Create text in TablerNone

### v4.3.1

- :rocket: Include Lost Detection

### v4.3.0

- :rocket: If breadcrumb context is not in the vue-router, call Window.Location

### v4.2.1

- :rocket: Fix lints and checks

### v4.2.0

- :tada: Add JSON Schema Component

### v4.1.1

- :bug: Add missing component

### v4.1.0

- :rocket: Add delete confirmation to TablerDelete

### v4.0.0

- :rocket: Migrate to Typescript
- :rocket: Remove Hardcoded `No` prefix from TablerNone

### v3.87.4

- :rocket: Continue iterating on adding npm Trusted Publisher

### v3.87.3

- :rocket: Add npm Trusted Publisher

### v3.87.2

- :rocket: Add npm Trusted Publisher

### v3.87.1

- :rocket: Add npm Trusted Publisher

### v3.87.0

- :rocket: Improvements to AutoFocus on Input

### v3.86.0

- :rocket: Allow disabling Fade Transition on Modal

### v3.85.0

- :rocket: Show time in localtime by default in Epoch Component

### v3.84.0

- :rocket: Add Modal Fade Animation

### v3.83.3

- :rocket: Additional Exports Options in Package.json

### v3.83.2

- :rocket: Avoid Ugly Autofill background in Firefox

### v3.83.1

- :arrow_up: Update Core Deps

### v3.83.0

- :tada: Password Fields can be unhidden
- :rocket: Icon=Search input fields get a `clear` button

### v3.82.0

- :rocket: Arrow customization for TablerSlidedown

### v3.81.0

- :rocket: Add visual indicator on hover to TablerIconButton
- :tada: Support Disabled State for TablerIconButton & TablerDelete

### v3.80.0

- :rocket: Add `clickAnywhereExpand` prop to TablerSlidedown

### v3.79.3

- :bug: Remove Debug Code

### v3.79.2

- :bug: Fix `ref` bug on inputs
- :rocket: Further improved Slidedown CSS

### v3.79.1

- :rocket: Fix a bunch of lints the new setup syntax uncovered

### v3.79.0

- :tada: Migrate all components to `<script setup>`
- :tada: Add `TablerSlidedown` component

### v3.78.2

- :bug: Fix disabled state on button

### v3.78.1

- :bug: Fix disabled state on button

### v3.78.0

- :rocket: Allow setting `disabled` prop on TablerButton

### v3.77.0

- :tada: Allow changing the position of TablerDropdown

### v3.76.0

- :tada: Add focus event on Input component

### v3.75.0

- :tada: Teleport `TablerModal` to body by default

### v3.74.0

- :tada: Introduce TS Linting

### v3.73.0

- :tada: Add `InlineAlert` component

### v3.72.1

- :bug: User error not committing the file

### v3.72.0

- :rocket: Add seperate File Input

### v3.71.0

- :rocket: Map Accept Value

### v3.70.0

- :rocket: Add Menu DisplayType option to TablerDelete

### v3.69.0

- :rocket: Move to dropdown for label descriptions

### v3.68.5

- :bug: Migrate to Setup for `Dropdown`

### v3.68.4

- :bug: Fix autoclose case

### v3.68.3

- :rocket: Add Bootstrap Dropdown Data

### v3.68.2

- :bug: Remove Nav Link

### v3.68.1

- :bug: Return to div

### v3.68.0

- :bug: Version Mismatch

### v3.67.1

- :bug: Disable Show by default

### v3.67.0

- :tada: Dropdown Card

### v3.66.5

- :tada: Make size configurable

### v3.66.4

- :bug: Vertical Alignment

### v3.66.3

- :rocket: Update Alignment

### v3.66.2

- :bug: Refresh Icon

### v3.66.1

- :bug: Fix props check

### v3.66.0

- :rocket: Add `ButtonIcon` component

### v3.65.0

- :rocket: Remove `ms-auto` from TablerPager top level

### v3.64.0

- :tada: Map TablerIconButton Enter actions to Click

### v3.63.0

- :rocket: Include Icon Slot

### v3.62.1

- :rocket: Update text selection on loading

### v3.62.0

- :tada: Allow custom sizes of dropdown

### v3.61.1

- :bug: Ensure Data Key exists in Schema

### v3.61.0

- :rocket: Automatically Expand TablerInput on newlines

### v3.60.2

- :rocket: Add `AutoWrap` option to Markdown

### v3.60.1

- :rocket: Manually call focus

### v3.60.0

- :rocket: Bubble up Blur Event

### v3.59.0

- :rocket: Pass `autofocus` through on input components

### v3.58.0

- :rocket: Call focus on Modal when created to allow immediate keyup intercepts

### v3.57.1

- :bug: Ensure parent click is ignored on Dropdown

### v3.57.0

- :tada: Add `TablerButton` with accessibility tags

### v3.56.2

- :bug: Pass Icon Size through in TablerDelete

### v3.56.1

- :rocket: Remove Hover On TablerIconButton

### v3.56.0

- :rocket: Add ability to hide advanced

### v3.55.3

- :bug: Dynamic loading causes vite to load all in production mode

### v3.55.2

- :bug: Switch to `setup` for IconButton

### v3.55.1

- :bug: Fix async import dep

### v3.55.0

- :rocket: Dynamic Icon Resolution

### v3.54.1

- :rocket: Use props instead for IconButton

### v3.54.0

- :tada: Sketch out new `IconButton` component

### v3.53.1

- :bug: Fix error status on Input component

### v3.53.0

- :rocket: Passthrough Autocomplete on input

### v3.52.0

- :rocket: Allow string dates in Epoch components

### v3.51.4

- :rocket: Avoid adding div when label isn't set in Enum

### v3.51.3

- :bug: Avoid overwriting `0` values

### v3.51.2

- :bug: Fix fallback order of placeholder text in textarea

### v3.51.1

- :rocket: Add `lock` and `user` icons to TablerInput

### v3.51.0

- :bug: Fix broken required (`*`) on input forms  ow that we don't use `form-label` due to it's margins

### v3.50.0

- :rocket: Show label conditionally to avoid 4px margin on top of input

### v3.49.0

- :rocket: Add ability to specify a search icon for TablerInput

### v3.48.0

- :rocket: Setup default stroke state

### v3.47.0

- :rocket: Use data function to setup Enum current state

### v3.46.0

- :rocket: Add `size` prop for delete icon size

### v3.45.1

- :bug: Placeholder should be first option on input if present

### v3.45.0

- :rocket: Add loading to delete button

### v3.44.1

- :bug: Allow alert to open

### v3.44.0

- :tada: Add `Alert` Component and update `Err` to use `Alert` internally

### v3.43.0

- :rocket: Reduce number of updates in `Input` and also declare all emits

### v3.42.0

- :bug: Use intermediary value so v-model can be used on text input

### v3.41.0

- :arrow_up: TablerInput `submit` event on `enter`

### v3.30.0

- :arrow_up: Update Latest Deps

### v3.29.4

- :rocket: Update Lint Rules

### v3.29.3

- :bug: Remove Style

### v3.29.2

- :bug: Fix Commat

### v3.29.1

- :bug: Add `soft` to wrap default

### v3.29.0

- :tada: Add `wrap` prop for input

### v3.28.0

- :tada: Only `label` is used for label

### v3.27.0

- :tada: Add stack trace to error modal

### v3.26.0

- :bug: Icon sizes became variable, explicitly fix all icon sizes

### v3.25.0

- :bug: Add `.stop.prevent` on button & icon click

### v3.24.0

- :bug: Update how `TablerRange` `update:modelValue` event is computed
- :arrow_up: Update all deps

### v3.23.1

- :bug: Fix offset from `form-label`

### v3.23.0

- :rocket: Add table, emoji, and tasklist support to Markdown Component

### v3.22.2

- :bug: Use new internal obj to avoid mutating schema

### v3.22.1

- :bug: White border on colours

### v3.22.0

- :bug: resect `required` fields in schema component

### v3.21.1

- :bug: Icon is now prefixed

### v3.21.0

- :rocket: Move to `@tabler/icons-vue` for most up-to-date icons
- :bug: Fix some small papercut warnings in `Pager` component

### v3.20.1

- :bug: `Pager` Initially set current from page

### v3.20.0

- :rocket: `Pager` Allow dynamic updates of page prop

### v3.19.0

- :bug: `Range` Fix initial state

### v3.18.0

- :rocket: `Dropdown` Take 100% of width of parent

### v3.17.8

- :bug: `TimeZone` Properly set label from value on init

### v3.17.7

- :rocket: `TimeZone` Default to No Timezone if a falsy model value is set

### v3.17.6

- :rocket: `TimeZone` Avoid external deps

### v3.17.5

- :rocket: `TimeZone` Add `No TimeZone` option

### v3.17.4

- :rocket: `TimeZone` Add disabled support

### v3.17.3

- :rocket: `TimeZone` Simpler TimeZone List

### v3.17.2

- :rocket: `TimeZone` Include desc and req. props

### v3.17.1

- :bug: `TimeZone` Export in default

### v3.17.0

- :tada: `TimeZone` Component

### v3.16.1

- :bug: `Epoch`: Fix assignmnet to constant

### v3.16.0

- :rocket: `Epoch`: Put time last in Human date format

### v3.15.0

- :rocket: Allow changing size of TablerModal

### v3.14.0

- :rocket: Use internal errorstr for handling numeric parsing

### v3.13.3

- :bug: Dynamic Type Resolution

### v3.13.2

- :arrow_up: Update Core Deps

### v3.13.1

- :bug: Fix Syntax

### v3.13.0

- :tada: Add support for `integer` type in JSON Schema

### v3.12.0

- :tada: Add support for `number` type in JSON Schema

### v3.11.2

- :bug: Syntax

### v3.11.1

- :bug: Fix component name

### v3.11.0

- :tada: Add `TablerColour` Component

### v3.10.0

- :tada: Use uniform `TablerLabel` internal class for inputs & allow slot use to the right of label

### v3.9.0

- :tada: Add `TablerRange`

### v3.8.4

- :bug: Be consistent with using UTC Hours for now

### v3.8.3

- :bug: Fix suffixes on `11th`, `12th`, `13th` because english is lawless

### v3.8.2

- :rocket: Minimize default Dropdown styling

### v3.8.1

- :bug: Fix Tabler Icon import

### v3.8.0

- :tada: Add Preliminary `Dropdown` component for modular Dropdowns

### v3.7.1

- :bug: Include missing components in `Enum` & `Toggle` comps
- :rocket: `TablerSchema`: Default to empty string for description prop
- :rocket: `TablerSchema`: Default to false for required prop

### v3.7.0

- :rocket: Include `description` and `required` to `TablerSchema` and sub components

### v3.6.0

- :rocket: Add `TablerPager` component for iterating over a list

### v3.5.0

- :rocket: Add `TablerNone` component for use when a list or property is empty

### v3.4.0

- :rocket: Add `TablerSchema` component for creating forms from basic JSON Schemas

### v3.3.0

- :rocket: Add `Human` mode (and make it the default) to `Epoch` and `EpochRange`

### v3.2.0

- :rocket: Add `required` Property to labelled components

### v3.1.3

- :bug: `Toggle`: Fix modelValue watch state
- :bug: `Enum`: Fix modelValue watch state

### v3.1.2

- :rocket: `Toggle`: Increase padding between label and toggle

### v3.1.1

- :bug: Fix display type display

### v3.1.0

- :rocket: Add display type to Delete

### v3.0.1

- :bug: Fix initial value

### v3.0.0

- :rocket: Standardize Enum Component

### v2.12.0

- :tada: Add `TablerDelete` component

### v2.11.0

- :tada: Add `TablerMarkdown` component

### v2.10.0

- :tada: Add Normalize Option to BreadCrumb component
- :bug: Move `whitespace: pre;` to text area to avoid breaking date inputs

### v2.9.0

- :bug: Add `white-space: pre;` to text area to retain newline characters

### v2.8.0

- :tada: Add Enum Component

### v2.7.0

- :tada: Add Bytes Component

### v2.6.0

- :tada: Add Epoch Component
- :tada: Add EpochRange Component

### v2.5.0

- :tada: Add BreadCrumb Component

### v2.4.0

- :bug: Numeric input should output numerics in TablerInput

### v2.3.1

- :rocket: Remove Debug Code

### v2.3.0

- :rocket: Improved List Component

### v2.2.9

- :rocket: Toggle: Centre Label

### v2.2.8

- :bug: Toggle: Set initial value

### v2.2.7

- :bug: Toggle: Should expect boolean value for modelValue

### v2.2.6

- :tada: Bump GH Actions

### v2.2.5

- :tada: Add GH AutoReleaser

### v2.2.4

- :bug: TablerList: Async Call

### v2.2.3

- :bug: TablerList: Prepopulate list

### v2.2.2

- :bug: TablerList: Only update filter if namekey is present

### v2.2.1

- :tada: Add initial value for TablerList

### v2.2.0

- :tada: Add toggle & list components

### v2.1.2

- :bug: Remove href in TablerSelect

### v2.1.1

- :bug: Fix directive name

### v2.1.0

- :rocket: Add `inline` prop to loading mode

### v2.0.0

- :rocket: Prefix all components with `Tabler` to pass Vue ESLint
- :tada: Allow user defined `type` prop in Input Component

### v1.4.0

- :tada: `Loading` component

### v1.3.0

- :rocket: `Input#disabled` prop

### v1.2.0

- :tada: `Input` Component

### v1.1.0

- :rocket: Add new components & linting

### v1.0.1

- :bug: package.json fixes for exporting as module

### v1.0.0

- Initial Release
- `Select` Component

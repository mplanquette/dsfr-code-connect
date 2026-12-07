// Case à cocher DSFR, set « Section » : légende « Titre de section » + deux groupes inclus.
// Thème sombre = CSS seul.
// Le titre est lu dans la propriété « Titre de section ». Chaque groupe inclus est lu dans ses
// atomes (légende, options et leurs descriptions), sans passer par son template, pour éviter un
// fieldset et une légende en double. Les identifiants sont préfixés par le numéro de groupe pour
// rester uniques d'un groupe à l'autre.
// Angular : dsfr-fieldset projette chaque groupe via un *fieldsetElement.
// Vue : DsfrCheckboxSet n'a pas de rendu pour la description de la légende (ignorée).
import figma from 'figma'
import type { InstanceHandle } from 'figma'
import { findAtom, findAtoms, readLabelAtom } from '../_shared/form'
import { readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const GROUP_NAME = /^⚙️ Varier les propriétés - Case à cocher - Groupe \d+$/
const ITEM_NAME = /^⚙️ Varier les propriétés - Case à cocher - Item \d+$/

const title = instance.getString('Titre de section')
const disabled = readVariantFlag(instance, 'Désactivé')

/** Légende et options d'un groupe inclus, lues dans ses atomes (pas via son template). */
function readGroup(group: InstanceHandle, groupIndex: number) {
  const { text: legend, hint: legendHint } = readLabelAtom(findAtom(group, '⚙️ Varier les propriétés - Légende'), 'Légende', `Groupe ${groupIndex}`)
  const options = findAtoms(group, ITEM_NAME).map((item, index) => ({
    index: index + 1,
    ...readLabelAtom(findAtom(item, '⚙️ Varier les propriétés - Libellé'), 'Libellé', `Option ${index + 1}`),
  }))
  return { index: groupIndex, legend, legendHint, options }
}

const groups = instance
  .findConnectedInstances((node) => GROUP_NAME.test(node.name.trim()))
  .filter((node): node is InstanceHandle => node.type === 'INSTANCE')
  .map((group, index) => readGroup(group, index + 1))

const rendered = renderFor(stack, {
  angular: () => {
    const groupBlocks = groups.map((group) => {
      const legendHintAttr = group.legendHint ? ` hint="${escapeAttribute(group.legendHint)}"` : ''
      const optionLines = group.options.map(
        (option) =>
          `    <dsfr-form-checkbox *fieldsetElement label="${escapeAttribute(option.text)}"${option.hint ? ` hint="${escapeAttribute(option.hint)}"` : ''}></dsfr-form-checkbox>`,
      )
      return `  <dsfr-fieldset *fieldsetElement legend="${escapeAttribute(group.legend)}"${legendHintAttr}>
${optionLines.join('\n')}
  </dsfr-fieldset>`
    })
    return {
      imports: ["import { DsfrFormCheckboxComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-fieldset legend="${escapeAttribute(title)}"${disabled ? ' [disabled]="true"' : ''}>
${groupBlocks.join('\n')}
</dsfr-fieldset>`,
    }
  },
  html: () => {
    const disabledAttr = disabled ? ' disabled' : ''
    const groupBlocks = groups.map((group) => {
      const legendHintBlock = group.legendHint
        ? `\n        <span class="fr-hint-text">${escapeText(group.legendHint)}</span>\n      `
        : ''
      const optionBlocks = group.options.map((option) => {
        const optionHintBlock = option.hint
          ? `\n            <span class="fr-hint-text">${escapeText(option.hint)}</span>\n          `
          : ''
        return `      <div class="fr-fieldset__element">
        <div class="fr-checkbox-group">
          <input type="checkbox" id="checkbox-${group.index}-${option.index}" name="checkbox-section-${group.index}"${disabledAttr} />
          <label class="fr-label" for="checkbox-${group.index}-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>
        </div>
      </div>`
      })
      return `  <div class="fr-fieldset__element">
    <fieldset class="fr-fieldset" id="checkbox-section-group-${group.index}" aria-labelledby="checkbox-section-group-${group.index}-legend">
      <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="checkbox-section-group-${group.index}-legend">${escapeText(group.legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
    </fieldset>
  </div>`
    })
    return {
      example: figma.code`<fieldset class="fr-fieldset" id="checkbox-section" aria-labelledby="checkbox-section-legend"${disabledAttr}>
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="checkbox-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  react: () => {
    const groupBlocks = groups.map((group) => {
      const hintLine = group.legendHint ? `\n      hintText="${escapeAttribute(group.legendHint)}"` : ''
      const optionEntries = group.options.map(
        (option) =>
          `        { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { name: 'checkbox-section-${group.index}' } }`,
      )
      return `  <div className="fr-fieldset__element">
    <Checkbox
      legend="${escapeAttribute(group.legend)}"${hintLine}
      options={[
${optionEntries.join(',\n')}
      ]}${disabled ? ' disabled' : ''}
    />
  </div>`
    })
    return {
      imports: ["import { Checkbox } from '@codegouvfr/react-dsfr/Checkbox'"],
      example: figma.code`<fieldset className="fr-fieldset" id="checkbox-section" aria-labelledby="checkbox-section-legend"${disabled ? ' disabled' : ''}>
  <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="checkbox-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  vue: () => {
    const groupBlocks = groups.map((group) => {
      const optionEntries = group.options.map(
        (option) =>
          `      { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, name: 'checkbox-${group.index}-${option.index}', value: 'option-${group.index}-${option.index}' }`,
      )
      return `  <DsfrCheckboxSet
    legend="${escapeAttribute(group.legend)}"
    :options="[
${optionEntries.join(',\n')}
    ]"${disabled ? ' disabled' : ''}
  />`
    })
    return {
      imports: [
        "import DsfrCheckboxSet from '@gouvminint/vue-dsfr/DsfrCheckboxSet.vue'",
        "import DsfrFieldset from '@gouvminint/vue-dsfr/DsfrFieldset.vue'",
      ],
      example: figma.code`<DsfrFieldset legend="${escapeAttribute(title)}"${disabled ? ' disabled' : ''}>
${groupBlocks.join('\n')}
</DsfrFieldset>`,
    }
  },
})

export default {
  id: 'checkbox-section',
  ...rendered,
  metadata: { nestable: true },
}

// Bouton radio DSFR, set « Section » (titre + deux groupes inclus). Thème sombre = CSS seul.
// Le titre est lu dans la propriété « Tire de section » (coquille du design, conservée telle
// quelle : c'est le vrai nom de la propriété). Chaque groupe inclus est lu dans ses atomes
// (légende, options, leurs descriptions et l'option cochée), sans passer par son template, pour
// éviter un fieldset et une légende en double. Les identifiants sont préfixés par le numéro de
// groupe pour rester uniques d'un groupe à l'autre.
// Angular : chaque groupe est un dsfr-form-radio projeté via un *fieldsetElement.
// Vue : pas de description de légende (DsfrRadioButtonSet n'a pas de prop vérifiée pour cela).
import figma from 'figma'
import type { InstanceHandle } from 'figma'
import { findAtom, findAtoms, readLabelAtom } from '../_shared/form'
import { readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const GROUP_NAME = /^⚙️ Varier les propriétés - Bouton radio - Groupe \d+$/
const OPTION_NAME = /^(⚙️ Varier les propriétés - Radio \d+|Thème clair \/ Bouton radio - Item)$/
const LABEL_NAMES = ['⚙️ Varier les propriétés - Libellé', '⚙️ Varier les propriétés - Label']

const title = instance.getString('Tire de section')
const disabled = readVariantFlag(instance, 'Désactivé')

/** Légende, options et option cochée d'un groupe inclus, lues dans ses atomes (pas via son template). */
function readGroup(group: InstanceHandle, groupIndex: number) {
  const { text: legend, hint: legendHint } = readLabelAtom(findAtom(group, '⚙️ Varier les propriétés - Légende'), 'Légende', `Groupe ${groupIndex}`)
  const options = findAtoms(group, OPTION_NAME).map((option, index) => {
    const labelAtom = LABEL_NAMES.map((name) => findAtom(option, name)).find((atom) => atom !== undefined)
    return {
      index: index + 1,
      checked: readVariantFlag(option, 'Coché'),
      ...readLabelAtom(labelAtom, 'Libellé', `Option ${index + 1}`),
    }
  })
  const checkedIndex = options.find((option) => option.checked)?.index
  return { index: groupIndex, legend, legendHint, options, checkedIndex }
}

const groups = instance
  .findConnectedInstances((node) => GROUP_NAME.test(node.name.trim()))
  .filter((node): node is InstanceHandle => node.type === 'INSTANCE')
  .map((group, index) => readGroup(group, index + 1))

const rendered = renderFor(stack, {
  angular: () => {
    const groupBlocks = groups.map((group) => {
      const hintAttr = group.legendHint ? `\n    hint="${escapeAttribute(group.legendHint)}"` : ''
      const optionLines = group.options.map(
        (option) => `      { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${group.index}-${option.index}' }`,
      )
      return `  <dsfr-form-radio
    *fieldsetElement
    name="radio-section-${group.index}"
    legend="${escapeAttribute(group.legend)}"${hintAttr}
    [options]="[
${optionLines.join(',\n')}
    ]"${group.checkedIndex ? ` value="option-${group.index}-${group.checkedIndex}"` : ''}></dsfr-form-radio>`
    })
    return {
      imports: ["import { DsfrFormRadioComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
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
        const checkedAttr = option.index === group.checkedIndex ? ' checked' : ''
        const optionHintBlock = option.hint
          ? `\n            <span class="fr-hint-text">${escapeText(option.hint)}</span>\n          `
          : ''
        return `      <div class="fr-fieldset__element">
        <div class="fr-radio-group">
          <input type="radio" id="radio-${group.index}-${option.index}" name="radio-section-${group.index}" value="option-${group.index}-${option.index}"${checkedAttr}${disabledAttr} />
          <label class="fr-label" for="radio-${group.index}-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>
        </div>
      </div>`
      })
      return `  <div class="fr-fieldset__element">
    <fieldset class="fr-fieldset" id="radio-section-group-${group.index}" aria-labelledby="radio-section-group-${group.index}-legend">
      <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-section-group-${group.index}-legend">${escapeText(group.legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
    </fieldset>
  </div>`
    })
    return {
      example: figma.code`<fieldset class="fr-fieldset" id="radio-section" aria-labelledby="radio-section-legend"${disabledAttr}>
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  react: () => {
    const groupBlocks = groups.map((group) => {
      const hintLine = group.legendHint ? `\n      hintText="${escapeAttribute(group.legendHint)}"` : ''
      const optionEntries = group.options.map(
        (option) =>
          `        { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { value: 'option-${group.index}-${option.index}'${option.index === group.checkedIndex ? ', defaultChecked: true' : ''} } }`,
      )
      return `  <div className="fr-fieldset__element">
    <RadioButtons
      name="radio-section-${group.index}"
      legend="${escapeAttribute(group.legend)}"${hintLine}
      options={[
${optionEntries.join(',\n')}
      ]}${disabled ? ' disabled' : ''}
    />
  </div>`
    })
    return {
      imports: ["import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons'"],
      example: figma.code`<fieldset className="fr-fieldset" id="radio-section" aria-labelledby="radio-section-legend"${disabled ? ' disabled' : ''}>
  <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  vue: () => {
    const groupBlocks = groups.map((group) => {
      const optionEntries = group.options.map(
        (option) =>
          `      { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${group.index}-${option.index}' }`,
      )
      return `  <DsfrRadioButtonSet
    name="radio-section-${group.index}"
    legend="${escapeAttribute(group.legend)}"
    :options="[
${optionEntries.join(',\n')}
    ]"${group.checkedIndex ? ` model-value="option-${group.index}-${group.checkedIndex}"` : ''}${disabled ? ' disabled' : ''}
  />`
    })
    return {
      imports: [
        "import DsfrRadioButtonSet from '@gouvminint/vue-dsfr/DsfrRadioButtonSet.vue'",
        "import DsfrFieldset from '@gouvminint/vue-dsfr/DsfrFieldset.vue'",
      ],
      example: figma.code`<DsfrFieldset legend="${escapeAttribute(title)}"${disabled ? ' disabled' : ''}>
${groupBlocks.join('\n')}
</DsfrFieldset>`,
    }
  },
})

export default {
  id: 'radio-section',
  ...rendered,
  metadata: { nestable: true },
}

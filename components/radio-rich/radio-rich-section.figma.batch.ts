// Bouton radio riche DSFR, set « Section » (titre + deux groupes inclus). Thème sombre = CSS seul.
// Le titre est lu dans l'atome « Titre de section » (la section elle-même ne porte aucune propriété
// texte). Chaque groupe inclus est lu dans ses atomes via radio-rich-model.ts (légende, options,
// leurs descriptions, l'option cochée et le pictogramme), sans passer par son template, pour éviter
// un fieldset et une légende en double. Les identifiants sont préfixés par le numéro de groupe pour
// rester uniques d'un groupe à l'autre. Les groupes sont disposés en ligne.
// Angular : chaque groupe est un dsfr-form-radio-rich projeté via un *fieldsetElement.
// Vue : pas de description de légende.
import figma from 'figma'
import type { InstanceHandle } from 'figma'
import { findAtom } from '../_shared/form'
import { readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'
import { ANGULAR_ARTWORK, REACT_ILLUSTRATION, VUE_ARTWORK, htmlPictogram, readRichGroup } from './radio-rich-model'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const GROUP_NAME = /^⚙️ Varier les propriétés - Bouton radio riches - Groupe \d+$/

const titleAtom = findAtom(instance, '⚙️ Varier les propriétés - Titre de section')
const title = titleAtom ? titleAtom.getString('Titre de section') : 'Titre de section'
const disabled = readVariantFlag(instance, 'Désactivé')

const groups = instance
  .findConnectedInstances((node) => GROUP_NAME.test(node.name.trim()))
  .filter((node): node is InstanceHandle => node.type === 'INSTANCE')
  .map((group, index) => ({ index: index + 1, ...readRichGroup(group, `Groupe ${index + 1}`) }))

const rendered = renderFor(stack, {
  angular: () => {
    const groupBlocks = groups.map((group) => {
      const hintAttr = group.legendHint ? `\n    hint="${escapeAttribute(group.legendHint)}"` : ''
      const optionLines = group.options.map(
        (option) => `      { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${group.index}-${option.index}'${option.pictogram ? ANGULAR_ARTWORK : ''} }`,
      )
      return `  <dsfr-form-radio-rich
    *fieldsetElement
    name="radio-rich-section-${group.index}"
    legend="${escapeAttribute(group.legend)}"${hintAttr}
    [inline]="true"
    [options]="[
${optionLines.join(',\n')}
    ]"${group.checkedIndex ? ` value="option-${group.index}-${group.checkedIndex}"` : ''}></dsfr-form-radio-rich>`
    })
    return {
      imports: ["import { DsfrFormRadioRichComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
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
        <div class="fr-radio-group fr-radio-rich">
          <input type="radio" id="radio-rich-${group.index}-${option.index}" name="radio-rich-section-${group.index}" value="option-${group.index}-${option.index}"${checkedAttr}${disabledAttr} />
          <label class="fr-label" for="radio-rich-${group.index}-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>${option.pictogram ? htmlPictogram('          ') : ''}
        </div>
      </div>`
      })
      return `  <div class="fr-fieldset__element">
    <fieldset class="fr-fieldset fr-fieldset--inline" id="radio-rich-section-group-${group.index}" aria-labelledby="radio-rich-section-group-${group.index}-legend">
      <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-rich-section-group-${group.index}-legend">${escapeText(group.legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
    </fieldset>
  </div>`
    })
    return {
      example: figma.code`<fieldset class="fr-fieldset" id="radio-rich-section" aria-labelledby="radio-rich-section-legend"${disabledAttr}>
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-rich-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  react: () => {
    const groupBlocks = groups.map((group) => {
      const hintLine = group.legendHint ? `\n      hintText="${escapeAttribute(group.legendHint)}"` : ''
      const optionEntries = group.options.map(
        (option) =>
          `        { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { value: 'option-${group.index}-${option.index}'${option.index === group.checkedIndex ? ', defaultChecked: true' : ''} }${option.pictogram ? REACT_ILLUSTRATION : ''} }`,
      )
      return `  <div className="fr-fieldset__element">
    <RadioButtons
      name="radio-rich-section-${group.index}"
      legend="${escapeAttribute(group.legend)}"${hintLine}
      orientation="horizontal"
      options={[
${optionEntries.join(',\n')}
      ]}${disabled ? ' disabled' : ''}
    />
  </div>`
    })
    return {
      imports: ["import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons'"],
      example: figma.code`<fieldset className="fr-fieldset" id="radio-rich-section" aria-labelledby="radio-rich-section-legend"${disabled ? ' disabled' : ''}>
  <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-rich-section-legend">${escapeText(title)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
    }
  },
  vue: () => {
    const groupBlocks = groups.map((group) => {
      const optionEntries = group.options.map(
        (option) =>
          `      { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${group.index}-${option.index}'${option.pictogram ? VUE_ARTWORK : ''} }`,
      )
      return `  <DsfrRadioButtonSet
    name="radio-rich-section-${group.index}"
    legend="${escapeAttribute(group.legend)}"
    rich
    inline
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
  id: 'radio-rich-section',
  ...rendered,
  metadata: { nestable: true },
}

// Bouton radio riche DSFR, set « Groupe » (toujours disposé en ligne). Thème sombre = CSS seul.
// La légende et sa description, les libellés, leurs descriptions, l'option cochée et la présence
// du pictogramme sont lus dans le design via radio-rich-model.ts. Le message du groupe est lu
// dans son atome selon « État » (Valide / Erreur). « Message d'information » n'est pas lue.
// React : les options passent EN LIGNE dans options={[...]} (pas de const options) ; react-dsfr
// détecte le mode riche dès qu'une option porte une prop `illustration`.
// Vue : DsfrRadioButtonSet avec la prop `rich` ; aucune prop vérifiée pour la description de la
// légende (elle n'a pas de rendu dédié).
import figma from 'figma'
import { findAtoms, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'
import { ANGULAR_ARTWORK, REACT_ILLUSTRATION, VUE_ARTWORK, htmlPictogram, readRichGroup } from './radio-rich-model'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const MESSAGE_NAME = /^Thème clair \/ Éléments \/ Message de formulaire \/ (Erreur|Valide)$/
const state = readEnum(instance, 'État', { Default: 'none', Valide: 'valid', Erreur: 'error' } as const)
const disabled = readVariantFlag(instance, 'Désactivé')
const { legend, legendHint, options, checkedIndex } = readRichGroup(instance, 'Légende du groupe')
const message = state === 'none'
  ? ''
  : readMessageAtom(findAtoms(instance, MESSAGE_NAME)[0], state === 'valid' ? 'Texte de validation' : "Texte d'erreur")

const rendered = renderFor(stack, {
  angular: () => {
    const hintAttr = legendHint ? `\n  hint="${escapeAttribute(legendHint)}"` : ''
    const messageAttr = state === 'none' ? '' : ` message="${escapeAttribute(message)}" messageSeverity="${state}"`
    const optionLines = options.map((option) =>
      `    { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${option.index}'${option.pictogram ? ANGULAR_ARTWORK : ''} }`,
    )
    return {
      imports: ["import { DsfrFormRadioRichComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-radio-rich
  name="radio-rich"
  legend="${escapeAttribute(legend)}"${hintAttr}
  [inline]="true"
  [options]="[
${optionLines.join(',\n')}
  ]"${checkedIndex ? ` value="option-${checkedIndex}"` : ''}${disabled ? ' [disabled]="true"' : ''}${messageAttr}></dsfr-form-radio-rich>`,
    }
  },
  html: () => {
    const stateClass = { none: '', valid: ' fr-fieldset--valid', error: ' fr-fieldset--error' }[state]
    const disabledAttr = disabled ? ' disabled' : ''
    const legendHintBlock = legendHint ? `\n    <span class="fr-hint-text">${escapeText(legendHint)}</span>\n  ` : ''
    const optionBlocks = options.map((option) => {
      const optionHintBlock = option.hint ? `\n        <span class="fr-hint-text">${escapeText(option.hint)}</span>\n      ` : ''
      const checkedAttr = option.index === checkedIndex ? ' checked' : ''
      const pictogramBlock = option.pictogram ? htmlPictogram('      ') : ''
      return `  <div class="fr-fieldset__element">
    <div class="fr-radio-group fr-radio-rich">
      <input type="radio" id="radio-rich-${option.index}" name="radio-rich-group" value="option-${option.index}"${checkedAttr}${disabledAttr} />
      <label class="fr-label" for="radio-rich-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>${pictogramBlock}
    </div>
  </div>`
    })
    const messageBlock = state === 'none' ? '' : `\n    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>\n  `
    return {
      example: figma.code`<fieldset class="fr-fieldset fr-fieldset--inline${stateClass}" id="radio-rich-group" aria-labelledby="radio-rich-group-legend radio-rich-group-messages">
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-rich-group-legend">${escapeText(legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
  <div class="fr-messages-group" id="radio-rich-group-messages" aria-live="polite">${messageBlock}</div>
</fieldset>`,
    }
  },
  react: () => {
    const hintLine = legendHint ? `\n  hintText="${escapeAttribute(legendHint)}"` : ''
    const severity = state === 'none'
      ? ''
      : ` state="${state === 'valid' ? 'success' : 'error'}" stateRelatedMessage="${escapeAttribute(message)}"`
    const optionEntries = options.map((option) =>
      `    { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { value: 'option-${option.index}'${option.index === checkedIndex ? ', defaultChecked: true' : ''} }${option.pictogram ? REACT_ILLUSTRATION : ''} }`,
    )
    return {
      imports: ["import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons'"],
      example: figma.code`<RadioButtons
  name="radio-rich"
  legend="${escapeAttribute(legend)}"${hintLine}
  orientation="horizontal"
  options={[
${optionEntries.join(',\n')}
  ]}${disabled ? ' disabled' : ''}${severity}
/>`,
    }
  },
  vue: () => {
    const messageAttr = state === 'none' ? '' : ` ${state === 'valid' ? 'valid-message' : 'error-message'}="${escapeAttribute(message)}"`
    const optionEntries = options.map((option) =>
      `    { label: '${escapeAttribute(escapeJsString(option.text))}', value: 'option-${option.index}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}${option.pictogram ? VUE_ARTWORK : ''} }`,
    )
    return {
      imports: ["import DsfrRadioButtonSet from '@gouvminint/vue-dsfr/DsfrRadioButtonSet.vue'"],
      example: figma.code`<DsfrRadioButtonSet
  name="radio-rich"
  legend="${escapeAttribute(legend)}"
  rich
  inline
  :options="[
${optionEntries.join(',\n')}
  ]"${checkedIndex ? ` model-value="option-${checkedIndex}"` : ''}${disabled ? ' disabled' : ''}${messageAttr}
/>`,
    }
  },
})

export default {
  id: 'radio-rich-group',
  ...rendered,
  metadata: { nestable: true },
}

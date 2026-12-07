// Bouton radio DSFR, set « Groupe ». Thème sombre = CSS seul (non connecté).
// La légende (et sa description), le libellé de chaque option (et sa description) et l'option
// cochée sont lus dans le design. Le nombre d'options est celui du design : 8 en vertical,
// 3 en horizontal.
// Deux nommages coexistent : « ⚙️ Varier les propriétés - Radio N » avec un atome
// « ⚙️ Varier les propriétés - Libellé », ou « Thème clair / Bouton radio - Item » avec un atome
// « ⚙️ Varier les propriétés - Label » (variante Erreur verticale). Les deux sont acceptés.
// Le message du groupe est lu dans son atome selon « État » (Valide / Erreur).
// « Message d'information » n'est pas lue.
// React : les options passent EN LIGNE dans options={[...]} (pas de const options), pour que ce
// snippet puisse être inclus tel quel dans une section.
// Vue : pas de prop vérifiée pour la description de la légende (elle n'a pas de rendu dédié).
import figma from 'figma'
import { findAtom, findAtoms, readLabelAtom, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const horizontal = readEnum(instance, 'Orientation', { Horizontal: true, Vertical: false })
const state = readEnum(instance, 'État', { Défaut: 'none', Valide: 'valid', Erreur: 'error' } as const)
const disabled = readVariantFlag(instance, 'Désactivé')

const OPTION_NAME = /^(⚙️ Varier les propriétés - Radio \d+|Thème clair \/ Bouton radio - Item)$/
const LABEL_NAMES = ['⚙️ Varier les propriétés - Libellé', '⚙️ Varier les propriétés - Label']

const { text: legend, hint: legendHint } = readLabelAtom(findAtom(instance, '⚙️ Varier les propriétés - Légende'), 'Légende', 'Légende du groupe')
const options = findAtoms(instance, OPTION_NAME).map((option, index) => {
  const labelAtom = LABEL_NAMES.map((name) => findAtom(option, name)).find((atom) => atom !== undefined)
  return {
    index: index + 1,
    checked: readVariantFlag(option, 'Coché'),
    ...readLabelAtom(labelAtom, 'Libellé', `Option ${index + 1}`),
  }
})
const checkedIndex = options.find((option) => option.checked)?.index
const message = state === 'none'
  ? ''
  : readMessageAtom(findAtom(instance, '⚙️ Varier les propriétés - Message de formulaire'), state === 'valid' ? 'Texte de validation' : "Texte d'erreur")

const rendered = renderFor(stack, {
  angular: () => {
    const hintAttr = legendHint ? `\n  hint="${escapeAttribute(legendHint)}"` : ''
    const messageAttr = state === 'none' ? '' : ` message="${escapeAttribute(message)}" messageSeverity="${state}"`
    const optionLines = options.map((option) =>
      `    { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${option.index}' }`,
    )
    return {
      imports: ["import { DsfrFormRadioComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-radio
  name="radio"
  legend="${escapeAttribute(legend)}"${hintAttr}
  [options]="[
${optionLines.join(',\n')}
  ]"${checkedIndex ? ` value="option-${checkedIndex}"` : ''}${horizontal ? ' [inline]="true"' : ''}${disabled ? ' [disabled]="true"' : ''}${messageAttr}></dsfr-form-radio>`,
    }
  },
  html: () => {
    const stateClass = { none: '', valid: ' fr-fieldset--valid', error: ' fr-fieldset--error' }[state]
    const disabledAttr = disabled ? ' disabled' : ''
    const legendHintBlock = legendHint ? `\n    <span class="fr-hint-text">${escapeText(legendHint)}</span>\n  ` : ''
    const optionBlocks = options.map((option) => {
      const optionHintBlock = option.hint ? `\n        <span class="fr-hint-text">${escapeText(option.hint)}</span>\n      ` : ''
      const checkedAttr = option.index === checkedIndex ? ' checked' : ''
      return `  <div class="fr-fieldset__element">
    <div class="fr-radio-group">
      <input type="radio" id="radio-${option.index}" name="radio-group" value="option-${option.index}"${checkedAttr}${disabledAttr} />
      <label class="fr-label" for="radio-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>
    </div>
  </div>`
    })
    const messageBlock = state === 'none' ? '' : `\n    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>\n  `
    return {
      example: figma.code`<fieldset class="fr-fieldset${horizontal ? ' fr-fieldset--inline' : ''}${stateClass}" id="radio-group" aria-labelledby="radio-group-legend radio-group-messages">
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-group-legend">${escapeText(legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
  <div class="fr-messages-group" id="radio-group-messages" aria-live="polite">${messageBlock}</div>
</fieldset>`,
    }
  },
  react: () => {
    const hintLine = legendHint ? `\n  hintText="${escapeAttribute(legendHint)}"` : ''
    const severity = state === 'none'
      ? ''
      : ` state="${state === 'valid' ? 'success' : 'error'}" stateRelatedMessage="${escapeAttribute(message)}"`
    const optionEntries = options.map((option) =>
      `    { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { value: 'option-${option.index}'${option.index === checkedIndex ? ', defaultChecked: true' : ''} } }`,
    )
    return {
      imports: ["import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons'"],
      example: figma.code`<RadioButtons
  name="radio"
  legend="${escapeAttribute(legend)}"${hintLine}
  options={[
${optionEntries.join(',\n')}
  ]}${horizontal ? ' orientation="horizontal"' : ''}${disabled ? ' disabled' : ''}${severity}
/>`,
    }
  },
  vue: () => {
    const severity = state === 'none'
      ? ''
      : ` ${state === 'valid' ? 'valid-message' : 'error-message'}="${escapeAttribute(message)}"`
    const optionEntries = options.map((option) =>
      `    { label: '${escapeAttribute(escapeJsString(option.text))}'${option.hint ? `, hint: '${escapeAttribute(escapeJsString(option.hint))}'` : ''}, value: 'option-${option.index}' }`,
    )
    return {
      imports: ["import DsfrRadioButtonSet from '@gouvminint/vue-dsfr/DsfrRadioButtonSet.vue'"],
      example: figma.code`<DsfrRadioButtonSet
  name="radio"
  legend="${escapeAttribute(legend)}"
  :options="[
${optionEntries.join(',\n')}
  ]"${checkedIndex ? ` model-value="option-${checkedIndex}"` : ''}${horizontal ? ' inline' : ''}${disabled ? ' disabled' : ''}${severity}
/>`,
    }
  },
})

export default {
  id: 'radio-group',
  ...rendered,
  metadata: { nestable: true },
}

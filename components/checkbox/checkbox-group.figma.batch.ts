// Case à cocher DSFR, set « Groupe ». Thème sombre = CSS seul. Focus et Survol = pseudo-états : ignorés.
// La légende (et sa description), le libellé de chaque option (et sa description) et le message
// du groupe sont lus dans les atomes du design. Le nombre d'options est celui du design :
// 8 en vertical, 3 en horizontal.
// « Message d'information » et « Description » ne sont pas lus : le message rendu dépend de
// « État » (Valide / Erreur).
// Angular : dsfr-fieldset projette des dsfr-form-checkbox via *fieldsetElement.
// React : les options passent EN LIGNE dans options={[...]} (pas de const options), pour que ce
// snippet puisse être inclus tel quel dans une section.
// Vue : DsfrCheckboxSet (autre composant que DsfrCheckbox de l'item) ; pas de prop vérifiée pour
// la description de la légende (elle n'a pas de rendu dédié).
import figma from 'figma'
import { findAtom, findAtoms, readLabelAtom, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const horizontal = readEnum(instance, 'Orientation', { Horizontal: true, Vertical: false })
const disabled = readVariantFlag(instance, 'Désactivé')
const state = readEnum(instance, 'État', { Défaut: 'none', Valide: 'valid', Erreur: 'error' } as const)

const ITEM_NAME = /^⚙️ Varier les propriétés - Case à cocher - Item \d+$/
const { text: legend, hint: legendHint } = readLabelAtom(findAtom(instance, '⚙️ Varier les propriétés - Légende'), 'Légende', 'Légende du groupe')
const options = findAtoms(instance, ITEM_NAME).map((item, index) => ({
  index: index + 1,
  ...readLabelAtom(findAtom(item, '⚙️ Varier les propriétés - Libellé'), 'Libellé', `Option ${index + 1}`),
}))
const message = state === 'none'
  ? ''
  : readMessageAtom(findAtom(instance, '⚙️ Varier les propriétés - Message de formulaire'), state === 'valid' ? 'Texte de validation' : "Texte d'erreur")

const rendered = renderFor(stack, {
  angular: () => {
    const hintAttr = legendHint ? ` hint="${escapeAttribute(legendHint)}"` : ''
    const messageAttr = state === 'none' ? '' : ` message="${escapeAttribute(message)}" messageSeverity="${state}"`
    const optionLines = options.map((option) =>
      `  <dsfr-form-checkbox *fieldsetElement label="${escapeAttribute(option.text)}"${option.hint ? ` hint="${escapeAttribute(option.hint)}"` : ''}></dsfr-form-checkbox>`,
    )
    return {
      imports: ["import { DsfrFormCheckboxComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-fieldset legend="${escapeAttribute(legend)}"${hintAttr}${horizontal ? ' [inline]="true"' : ''}${disabled ? ' [disabled]="true"' : ''}${messageAttr}>
${optionLines.join('\n')}
</dsfr-fieldset>`,
    }
  },
  html: () => {
    const stateClass = { none: '', valid: ' fr-fieldset--valid', error: ' fr-fieldset--error' }[state]
    const disabledAttr = disabled ? ' disabled' : ''
    const legendHintBlock = legendHint ? `\n    <span class="fr-hint-text">${escapeText(legendHint)}</span>\n  ` : ''
    const optionBlocks = options.map((option) => {
      const optionHintBlock = option.hint ? `\n        <span class="fr-hint-text">${escapeText(option.hint)}</span>\n      ` : ''
      return `  <div class="fr-fieldset__element">
    <div class="fr-checkbox-group">
      <input type="checkbox" id="checkbox-${option.index}" name="checkbox-group"${disabledAttr} />
      <label class="fr-label" for="checkbox-${option.index}">${escapeText(option.text)}${optionHintBlock}</label>
    </div>
  </div>`
    })
    const messageBlock = state === 'none' ? '' : `\n    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>`
    return {
      example: figma.code`<fieldset class="fr-fieldset${horizontal ? ' fr-fieldset--inline' : ''}${stateClass}" id="checkbox-group" aria-labelledby="checkbox-group-legend checkbox-group-messages"${disabledAttr}>
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="checkbox-group-legend">${escapeText(legend)}${legendHintBlock}</legend>
${optionBlocks.join('\n')}
  <div class="fr-messages-group" id="checkbox-group-messages" aria-live="polite">${messageBlock}
  </div>
</fieldset>`,
    }
  },
  react: () => {
    const hintLine = legendHint ? `\n  hintText="${escapeAttribute(legendHint)}"` : ''
    const severity = state === 'none'
      ? ''
      : ` state="${state === 'valid' ? 'success' : 'error'}" stateRelatedMessage="${escapeAttribute(message)}"`
    const optionEntries = options.map((option) =>
      `    { label: '${escapeJsString(option.text)}'${option.hint ? `, hintText: '${escapeJsString(option.hint)}'` : ''}, nativeInputProps: { name: 'checkbox-group' } }`,
    )
    return {
      imports: ["import { Checkbox } from '@codegouvfr/react-dsfr/Checkbox'"],
      example: figma.code`<Checkbox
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
      `    { label: '${escapeJsString(option.text)}'${option.hint ? `, hint: '${escapeJsString(option.hint)}'` : ''}, name: 'checkbox-${option.index}', value: 'option-${option.index}' }`,
    )
    return {
      imports: ["import DsfrCheckboxSet from '@gouvminint/vue-dsfr/DsfrCheckboxSet.vue'"],
      example: figma.code`<DsfrCheckboxSet
  legend="${escapeAttribute(legend)}"
  :options="[
${optionEntries.join(',\n')}
  ]"${horizontal ? ' inline' : ''}${disabled ? ' disabled' : ''}${severity}
/>`,
    }
  },
})

export default {
  id: 'checkbox-group',
  ...rendered,
  metadata: { nestable: true },
}

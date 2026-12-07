// Bouton radio riche DSFR, set « Item ». Focus et Survol = pseudo-états : ignorés. Thème sombre =
// CSS seul. Le libellé et sa description sont lus dans l'atome « Libellé » ; l'illustration et les
// placeholders de pictogramme sont décrits dans radio-rich-model.ts ; le design n'a pas d'atome
// message, d'où le texte générique selon « Validation ».
// React : pas de composant radio riche dédié, `RadioButtons` (wrapper de `Fieldset`, voir
// src/shared/Fieldset.tsx) détecte automatiquement la variante riche dès qu'une `option` porte
// une prop `illustration` (ReactNode), sans prop de mode explicite. `options[]` est déclaré en
// `const options = [...]` avant le JSX puis référencé par `options={options}`.
// Vue : DsfrRadioButtonSet expose une prop `rich` qui bascule l'ensemble en mode riche, les
// pictogrammes étant portés par `img`/`svgPath`/`imgTitle` sur chaque option.
import figma from 'figma'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { ANGULAR_ARTWORK, REACT_ILLUSTRATION, VUE_ARTWORK, htmlPictogram, readRichLabel } from './radio-rich-model'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const checked = readVariantFlag(instance, 'Coché')
const disabled = readVariantFlag(instance, 'Désactivé')
const pictogram = instance.getBoolean('Pictogramme')
const validation = readEnum(instance, 'Validation', { Default: 'none', Valide: 'valid', Erreur: 'error' } as const)
const { text: label, hint } = readRichLabel(instance, 'Libellé bouton radio')

const rendered = renderFor(stack, {
  angular: () => {
    const artwork = pictogram ? ANGULAR_ARTWORK : ''
    const optionHint = hint ? `, hint: '${escapeAttribute(escapeJsString(hint))}'` : ''
    const message = {
      none: '',
      valid: ` message="Texte de validation" messageSeverity="valid"`,
      error: ` message="Texte d'erreur" messageSeverity="error"`,
    }[validation]
    return {
      imports: ["import { DsfrFormRadioRichComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-radio-rich
  name="radio-rich"
  legend="Légende du champ"
  [options]="[{ label: '${escapeAttribute(escapeJsString(label))}', value: 'option-1'${optionHint}${artwork} }]"${checked ? ' value="option-1"' : ''}${disabled ? ' [disabled]="true"' : ''}${message}></dsfr-form-radio-rich>`,
    }
  },
  html: () => {
    const stateClass = { none: '', valid: ' fr-fieldset--valid', error: ' fr-fieldset--error' }[validation]
    const pictogramBlock = pictogram ? htmlPictogram('      ') : ''
    return {
      example: figma.code`<fieldset class="fr-fieldset${stateClass}" id="radio-rich" aria-labelledby="radio-rich-legend">
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="radio-rich-legend">Légende du champ</legend>
  <div class="fr-fieldset__element">
    <div class="fr-radio-group fr-radio-rich">
      <input type="radio" id="radio-rich-1" name="radio-rich" value="option-1"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''} />
      <label class="fr-label" for="radio-rich-1">${escapeText(label)}${hint ? `\n        <span class="fr-hint-text">${escapeText(hint)}</span>\n      ` : ''}</label>${pictogramBlock}
    </div>
  </div>
</fieldset>`,
    }
  },
  react: () => {
    const illustration = pictogram ? REACT_ILLUSTRATION : ''
    const hintText = hint ? `, hintText: '${escapeJsString(hint)}'` : ''
    const state = {
      none: '',
      valid: ` state="success" stateRelatedMessage="Texte de validation"`,
      error: ` state="error" stateRelatedMessage="Texte d'erreur"`,
    }[validation]
    return {
      imports: ["import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons'"],
      example: figma.code`const options = [{ label: '${escapeJsString(label)}'${hintText}, nativeInputProps: { value: 'option-1'${checked ? ', defaultChecked: true' : ''} }${illustration} }];

<RadioButtons
  name="radio-rich"
  legend="Légende du champ"
  options={options}${disabled ? ' disabled' : ''}${state}
/>`,
    }
  },
  vue: () => {
    const artwork = pictogram ? VUE_ARTWORK : ''
    const optionHint = hint ? `, hint: '${escapeAttribute(escapeJsString(hint))}'` : ''
    const message = {
      none: '',
      valid: ` valid-message="Texte de validation"`,
      error: ` error-message="Texte d'erreur"`,
    }[validation]
    return {
      imports: ["import DsfrRadioButtonSet from '@gouvminint/vue-dsfr/DsfrRadioButtonSet.vue'"],
      example: figma.code`<DsfrRadioButtonSet
  name="radio-rich"
  legend="Légende du champ"
  rich
  :options="[{ label: '${escapeAttribute(escapeJsString(label))}', value: 'option-1'${optionHint}${artwork} }]"${checked ? ' model-value="option-1"' : ''}${disabled ? ' disabled' : ''}${message}
/>`,
    }
  },
})

export default {
  id: 'radio-rich-item',
  ...rendered,
  metadata: { nestable: true },
}

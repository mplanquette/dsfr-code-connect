// Case à cocher DSFR, set « Item ». Les sets « 🚫 / SM » et « 🚫 / MD » sont des atomes internes
// Figma (la case seule), jamais utilisés tels quels par un dev : non connectés.
// Thème sombre = CSS seul : non connecté. Focus et Survol = pseudo-états : ignorés.
// Le libellé, sa description et le message sont lus dans les atomes du design (le libellé dans le
// cadre « Zone d'interaction », le message dans un atome conditionné par « Validation »).
// « Message d'information » (booléen Figma) n'est pas bindé séparément : le message rendu et sa
// sévérité dépendent de « Validation ».
// « Indéterminée » (ajouté en DSFR 1.15) :
//   - Angular : input [indeterminate], disponible depuis ngx-dsfr 1.4 ;
//   - HTML : pas d'attribut, `indeterminate` est une propriété JS pure sur l'élément, à
//     positionner en script (`el.indeterminate = true`) ;
//   - React : react-dsfr ne l'expose pas nativement (propriété DOM pure, il faudrait un ref
//     callback `nativeInputProps={{ ref: el => { if (el) el.indeterminate = true } }}`) : non
//     bindé pour rester lisible en Dev Mode, à câbler par le dev si besoin ;
//   - Vue : DsfrCheckbox n'expose pas de prop `indeterminate` : non bindable.
// React : Checkbox est un wrapper de `Fieldset` piloté par `options[]` (voir
// src/shared/Fieldset.tsx), pas de composant « case isolée » : `options[]` est déclaré en
// `const options = [...]` avant le JSX puis référencé par `options={options}`.
// Vue : `modelValue` est un tableau requis par DsfrCheckbox : on bascule entre `[]` et
// `['option-1']` pour représenter Coché/Décoché plutôt que d'exposer une prop `checked`
// (déclarée dans le type mais non branchée dans le template du composant).
import figma from 'figma'
import { findAtom, readLabelAtom, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack } = figma.batch as { stack: string }

const small = readEnum(instance, 'Taille', { SM: true, MD: false })
const checked = readVariantFlag(instance, 'Coché')
const indeterminate = readVariantFlag(instance, 'Indéterminée')
const disabled = readVariantFlag(instance, 'Désactivé')
const validation = readEnum(instance, 'Validation', { Aucune: 'none', Valide: 'valid', Erreur: 'error' } as const)

const { text: label, hint } = readLabelAtom(findAtom(instance, '⚙️ Varier les propriétés - Libellé'), 'Libellé', 'Libellé case à cocher')
const message = validation === 'none'
  ? ''
  : readMessageAtom(findAtom(instance, '⚙️ Varier les propriétés - Message de formulaire'), validation === 'valid' ? 'Texte de validation' : "Texte d'erreur")

const rendered = renderFor(stack, {
  angular: () => {
    const hintAttr = hint ? ` hint="${escapeAttribute(hint)}"` : ''
    const messageAttr = validation === 'none'
      ? ''
      : ` message="${escapeAttribute(message)}" messageSeverity="${validation}"`
    return {
      imports: ["import { DsfrFormCheckboxComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-checkbox label="${escapeAttribute(label)}"${hintAttr}${small ? ' [small]="true"' : ''}${checked ? ' [value]="true"' : ''}${indeterminate ? ' [indeterminate]="true"' : ''}${disabled ? ' [disabled]="true"' : ''}${messageAttr}></dsfr-form-checkbox>`,
    }
  },
  html: () => {
    const stateClass = { none: '', valid: ' fr-checkbox-group--valid', error: ' fr-checkbox-group--error' }[validation]
    const hintBlock = hint ? `\n    <span class="fr-hint-text">${escapeText(hint)}</span>\n  ` : ''
    const messageBlock = {
      none: '',
      valid: `\n    <p class="fr-message fr-message--valid">${escapeText(message)}</p>`,
      error: `\n    <p class="fr-message fr-message--error">${escapeText(message)}</p>`,
    }[validation]
    const script = indeterminate ? `\n  <script>document.getElementById('checkbox').indeterminate = true;</script>` : ''
    return {
      example: figma.code`<div class="fr-checkbox-group${small ? ' fr-checkbox-group--sm' : ''}${stateClass}">
  <input type="checkbox" id="checkbox" name="checkbox" aria-describedby="checkbox-messages"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''} />
  <label class="fr-label" for="checkbox">${escapeText(label)}${hintBlock}</label>
  <div class="fr-messages-group" id="checkbox-messages" aria-live="polite">${messageBlock}
  </div>
</div>${script}`,
    }
  },
  react: () => {
    const state = {
      none: '',
      valid: ` state="success"`,
      error: ` state="error"`,
    }[validation]
    const hintEntry = hint ? `, hintText: '${escapeJsString(hint)}'` : ''
    const relatedMessage = validation === 'none' ? '' : ` stateRelatedMessage="${escapeAttribute(message)}"`
    return {
      imports: ["import { Checkbox } from '@codegouvfr/react-dsfr/Checkbox'"],
      example: figma.code`const options = [{ label: '${escapeJsString(label)}'${hintEntry}, nativeInputProps: { name: 'checkbox'${checked ? ', defaultChecked: true' : ''} } }];

<Checkbox
  options={options}${small ? ' small' : ''}${disabled ? ' disabled' : ''}${state}${relatedMessage}
/>`,
    }
  },
  vue: () => {
    const hintLine = hint ? `\n  hint="${escapeAttribute(hint)}"` : ''
    const messageAttr = validation === 'none'
      ? ''
      : ` ${validation === 'error' ? 'error-message' : 'valid-message'}="${escapeAttribute(message)}"`
    return {
      imports: ["import DsfrCheckbox from '@gouvminint/vue-dsfr/DsfrCheckbox.vue'"],
      example: figma.code`<DsfrCheckbox
  label="${escapeAttribute(label)}"${hintLine}
  name="checkbox"
  value="option-1"${small ? ' small' : ''}${checked ? ` :model-value="['option-1']"` : ' :model-value="[]"'}${disabled ? ' disabled' : ''}${messageAttr}
/>`,
    }
  },
})

export default {
  id: 'checkbox-item',
  ...rendered,
  metadata: { nestable: true },
}

// Champ email du formulaire newsletter (« Element / Formulaire » desktop et mobile : même
// snippet des deux côtés, `layout` ne sert qu'à l'identifiant). « Etat » est le vrai nom de la
// propriété Figma (sans accent), conservé tel quel.
// Le message d'erreur est lu dans l'atome « Message de formulaire en erreur » ; en État Valide,
// le design remplace le champ par une alerte de succès : le snippet rend cette alerte (taille
// SM), avec le texte du calque « Description ». Le design ne porte pas de libellé de champ :
// « Adresse email » reste
// un libellé d'exemple.
//   - Angular : `dsfr-form-email` ;
//   - HTML : groupe de champ DSFR ;
//   - React : pas de composant email dédié, on utilise <Input> générique ;
//   - Vue : le champ email est interne au formulaire de DsfrNewsLetter, non exposé comme
//     composant séparé, approximé avec le champ générique DsfrInputGroup (valid/error).
import figma from 'figma'
import { readEnum } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { findAtom, readMessageAtom } from '../_shared/form'
import { escapeAttribute, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack, layout } = figma.batch as { stack: string; layout: 'desktop' | 'mobile' }

const state = readEnum(instance, 'Etat', { Default: 'none', Valide: 'valid', Erreur: 'error' } as const)

/** Message d'erreur lu dans son atome ; message de validation lu dans la description de l'alerte de succès. */
function readStateMessage(): string {
  if (state === 'error') return readMessageAtom(findAtom(instance, 'Message de formulaire en erreur'), "Texte d'erreur")
  if (state === 'valid') {
    const alert = findAtom(instance, 'Alerte')
    const description = alert?.findText('Description')
    return description?.type === 'TEXT' ? description.textContent : 'Texte de validation'
  }
  return ''
}

const message = readStateMessage()

const rendered = renderFor(stack, {
  angular: () => {
    if (state === 'valid') {
      return {
        imports: ["import { DsfrAlertComponent } from '@edugouvfr/ngx-dsfr'"],
        example: figma.code`<dsfr-alert message="${escapeAttribute(message)}" severity="success" alertSize="SM"></dsfr-alert>`,
      }
    }
    const severity = {
      none: '',
      valid: '',
      error: ` messageSeverity="error" message="${escapeAttribute(message)}"`,
    }[state]
    return {
      imports: ["import { DsfrFormEmailComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-email label="Adresse email" name="email"${severity}></dsfr-form-email>`,
    }
  },
  html: () => {
    if (state === 'valid') {
      return {
        example: figma.code`<div class="fr-alert fr-alert--success fr-alert--sm">
  <p>${escapeText(message)}</p>
</div>`,
      }
    }
    const stateClass = { none: '', valid: '', error: ' fr-input-group--error' }[state]
    const messageFragment = {
      none: '',
      valid: '',
      error: `\n  <p class="fr-message fr-message--error">${escapeText(message)}</p>`,
    }[state]
    return {
      example: figma.code`<div class="fr-input-group${stateClass}">
  <label class="fr-label" for="newsletter-email">Adresse email</label>
  <input class="fr-input" type="email" id="newsletter-email" name="newsletter-email" />${messageFragment}
</div>`,
    }
  },
  react: () => {
    if (state === 'valid') {
      return {
        imports: ["import { Alert } from '@codegouvfr/react-dsfr/Alert'"],
        example: figma.code`<Alert severity="success" small description="${escapeAttribute(message)}" />`,
      }
    }
    const stateProps = {
      none: '',
      valid: '',
      error: `\n  state="error"\n  stateRelatedMessage="${escapeAttribute(message)}"`,
    }[state]
    return {
      imports: ["import { Input } from '@codegouvfr/react-dsfr/Input'"],
      example: figma.code`<Input
  label="Adresse email"
  nativeInputProps={{ type: 'email', name: 'email' }}${stateProps} />`,
    }
  },
  vue: () => {
    if (state === 'valid') {
      return {
        imports: ["import DsfrAlert from '@gouvminint/vue-dsfr/DsfrAlert.vue'"],
        example: figma.code`<DsfrAlert type="success" small description="${escapeAttribute(message)}" />`,
      }
    }
    const messages = {
      none: '',
      valid: '',
      error: ` error-message="${escapeAttribute(message)}"`,
    }[state]
    return {
      imports: ["import DsfrInputGroup from '@gouvminint/vue-dsfr/DsfrInputGroup.vue'"],
      example: figma.code`<DsfrInputGroup label="Adresse email" type="email" v-model="email"${messages} />`,
    }
  },
})

export default {
  id: `follow-form-field-${layout}`,
  ...rendered,
  metadata: { nestable: true },
}

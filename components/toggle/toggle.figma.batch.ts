// Interrupteur DSFR : 2 sets utiles (Item, Groupe). Le set « 🚫 / Interrupteur » est l'atome
// interne Figma (le switch seul), non connecté. Thème sombre = CSS seul.
// Le libellé et le texte d'aide (selon « Voir Texte d'aide ») sont lus dans les propriétés de
// l'interrupteur ; le message de validation ou d'erreur est lu dans son atome selon « État ».
// « Voir message » (message d'information) n'est pas lu.
// « Alignement Gauche » : `labelPosition="left"` (Angular, React), `fr-toggle--label-left` (HTML),
// `label-left` (Vue). Déprécié depuis DSFR 1.14.1 pour raisons d'accessibilité : binding conservé
// pour refléter le design, le dev doit privilégier l'alignement à droite (défaut).
// React : « État » (message de validation/erreur) n'est PAS bindé, `ToggleSwitch` et
// `ToggleSwitchGroup` n'exposent aucune prop `state`/`stateRelatedMessage` contrairement à
// `dsfr-form-toggle`. `inputTitle` est obligatoire en mode non contrôlé (`defaultChecked`) côté
// TypeScript : placeholder statique.
// ToggleSwitchGroup n'a pas de légende : la légende du groupe n'apparaît pas en React.
// Vue : « Statut » → `no-text` inversé ; sévérité = `status` ('valid'|'error') +
// `valid-message`/`error-message`.
// Groupe : la légende et sa description sont lues dans l'atome de légende, chaque interrupteur
// (libellé, texte d'aide, état coché) dans ses propriétés, le message dans son atome selon « État ».
import figma from 'figma'
import type { InstanceHandle } from 'figma'
import { findAtoms, readLabelAtom, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeJsString, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack, kind } = figma.batch as { stack: string; kind: 'item' | 'group' }

const LEGEND_NAME = /^Thème clair \/ Éléments \/ Légende \/ (Default|Erreur|Valide)$/
const ITEM_NAME = /^Thème clair \/ Item$/
const MESSAGE_NAME = /^Thème clair \/ Éléments \/ Message de formulaire \/ (Erreur|Valide)$/

const leftAligned = readEnum(instance, 'Alignement', { Gauche: true, Droite: false })
const state = readEnum(instance, 'État', { Default: 'default', Valide: 'valid', Erreur: 'error' } as const)
const message = state === 'default'
  ? ''
  : readMessageAtom(findAtoms(instance, MESSAGE_NAME)[0], state === 'valid' ? 'Texte de validation' : "Texte d'erreur")

/** Libellé, texte d'aide (si visible) et état coché d'un interrupteur, lus dans ses propriétés. */
function readToggle(toggle: InstanceHandle) {
  return {
    label: toggle.getString('Libellé'),
    hint: toggle.getBoolean("Voir Texte d'aide") ? toggle.getString("Texte d'aide") : '',
    checked: readVariantFlag(toggle, 'Coché'),
  }
}

const item = kind === 'item' ? readToggle(instance) : undefined
const { text: legend, hint: legendHint } = kind === 'group'
  ? readLabelAtom(findAtoms(instance, LEGEND_NAME)[0], 'Légende', 'Légende du groupe')
  : { text: '', hint: '' }
const toggles = kind === 'group'
  ? findAtoms(instance, ITEM_NAME).map((toggle, index) => ({ index: index + 1, ...readToggle(toggle) }))
  : []

const rendered = renderFor(stack, {
  angular: () => {
    const severity = {
      default: '',
      valid: ` message="${escapeAttribute(message)}" messageSeverity="valid"`,
      error: ` message="${escapeAttribute(message)}" messageSeverity="error"`,
    }[state]
    const position = leftAligned ? ' labelPosition="left"' : ''
    if (kind === 'item') {
      const label = escapeAttribute(item!.label)
      const hint = item!.hint ? ` hint="${escapeAttribute(item!.hint)}"` : ''
      const showStatus = instance.getBoolean('Statut') ? '' : ' [showStatusLabel]="false"'
      const checked = readVariantFlag(instance, 'Coché') ? ' [value]="true"' : ''
      const disabled = readVariantFlag(instance, 'Désactivé') ? ' [disabled]="true"' : ''
      return {
        imports: ["import { DsfrFormToggleComponent } from '@edugouvfr/ngx-dsfr'"],
        example: figma.code`<dsfr-form-toggle label="${label}"${hint}${showStatus}${checked}${disabled}${position}${severity}></dsfr-form-toggle>`,
      }
    }
    const togglesLines = toggles
      .map((t) => {
        const label = escapeAttribute(t.label)
        const hint = t.hint ? ` hint="${escapeAttribute(t.hint)}"` : ''
        const checked = t.checked ? ' [value]="true"' : ''
        return `  <dsfr-form-toggle label="${label}"${hint}${checked}${position}></dsfr-form-toggle>`
      })
      .join('\n')
    return {
      imports: ["import { DsfrFormToggleComponent, DsfrFormTogglesGroupComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-form-toggles-group legend="${escapeAttribute(legend)}"${legendHint ? ` hint="${escapeAttribute(legendHint)}"` : ''}${severity}>
${togglesLines}
</dsfr-form-toggles-group>`,
    }
  },
  html: () => {
    const positionClass = leftAligned ? ' fr-toggle--label-left' : ''
    if (kind === 'item') {
      const label = escapeText(item!.label)
      const stateClass = { default: '', valid: ' fr-toggle--valid', error: ' fr-toggle--error' }[state]
      const checked = readVariantFlag(instance, 'Coché') ? ' checked' : ''
      const disabled = readVariantFlag(instance, 'Désactivé') ? ' disabled' : ''
      const status = instance.getBoolean('Statut') ? ' data-fr-checked-label="Activé" data-fr-unchecked-label="Désactivé"' : ''
      const hint = item!.hint ? `
  <p class="fr-hint-text" id="toggle-hint-text">${escapeText(item!.hint)}</p>` : ''
      const describedBy = item!.hint ? ' aria-describedby="toggle-hint-text toggle-messages"' : ' aria-describedby="toggle-messages"'
      const msgBlock = message
        ? `
  <div class="fr-messages-group" id="toggle-messages" aria-live="polite">
    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>
  </div>`
        : `
  <div class="fr-messages-group" id="toggle-messages" aria-live="polite"></div>`
      return {
        example: figma.code`<div class="fr-toggle${positionClass}${stateClass}">
  <input type="checkbox" class="fr-toggle__input" id="toggle" name="toggle"${checked}${disabled}${describedBy} />
  <label class="fr-toggle__label" for="toggle"${status}>${label}</label>${hint}${msgBlock}
</div>`,
      }
    }
    const stateClass = { default: '', valid: ' fr-fieldset--valid', error: ' fr-fieldset--error' }[state]
    const items = toggles
      .map((t) => {
        const hint = t.hint
          ? `\n          <p class="fr-hint-text" id="toggle-${t.index}-hint-text">${escapeText(t.hint)}</p>`
          : ''
        const checked = t.checked ? ' checked' : ''
        return `      <li>
        <div class="fr-toggle${positionClass} fr-toggle--border-bottom">
          <input type="checkbox" class="fr-toggle__input" id="toggle-${t.index}"${t.hint ? ` aria-describedby="toggle-${t.index}-hint-text"` : ''}${checked} />
          <label class="fr-toggle__label" for="toggle-${t.index}" data-fr-checked-label="Activé" data-fr-unchecked-label="Désactivé">${escapeText(t.label)}</label>${hint}
        </div>
      </li>`
      })
      .join('\n')
    const messageBlock = message
      ? `\n    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>\n  `
      : ''
    return {
      example: figma.code`<fieldset class="fr-fieldset${stateClass}" id="toggle-group" aria-labelledby="toggle-group-legend toggle-group-messages">
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="toggle-group-legend">${escapeText(legend)}${legendHint ? `
    <span class="fr-hint-text">${escapeText(legendHint)}</span>
  ` : ''}</legend>
  <div class="fr-fieldset__element">
    <ul class="fr-toggle__list">
${items}
    </ul>
  </div>
  <div class="fr-messages-group" id="toggle-group-messages" aria-live="polite">${messageBlock}</div>
</fieldset>`,
    }
  },
  react: () => {
    const position = leftAligned ? ' labelPosition="left"' : ''
    if (kind === 'item') {
      const label = escapeAttribute(item!.label)
      const hint = item!.hint ? ` helperText="${escapeAttribute(item!.hint)}"` : ''
      const showStatus = instance.getBoolean('Statut') ? '' : ' showCheckedHint={false}'
      const checked = readVariantFlag(instance, 'Coché') ? ' defaultChecked' : ''
      const disabled = readVariantFlag(instance, 'Désactivé') ? ' disabled' : ''
      return {
        imports: ["import { ToggleSwitch } from '@codegouvfr/react-dsfr/ToggleSwitch'"],
        example: figma.code`<ToggleSwitch label="${label}" inputTitle="Interrupteur"${hint}${showStatus}${checked}${disabled}${position} />`,
      }
    }
    const options = toggles
      .map((t) => `    { label: '${escapeJsString(t.label)}', inputTitle: 'Interrupteur ${t.index}'${t.hint ? `, helperText: '${escapeJsString(t.hint)}'` : ''}${t.checked ? ', defaultChecked: true' : ''} }`)
      .join(',\n')
    return {
      imports: ["import { ToggleSwitchGroup } from '@codegouvfr/react-dsfr/ToggleSwitchGroup'"],
      example: figma.code`<ToggleSwitchGroup
  toggles={[
${options}
  ]}${position}
/>`,
    }
  },
  vue: () => {
    const severity = {
      default: '',
      valid: ` status="valid" valid-message="${escapeAttribute(message)}"`,
      error: ` status="error" error-message="${escapeAttribute(message)}"`,
    }[state]
    if (kind === 'item') {
      const label = escapeAttribute(item!.label)
      const hint = item!.hint ? ` hint="${escapeAttribute(item!.hint)}"` : ''
      const showStatus = instance.getBoolean('Statut') ? '' : ' no-text'
      const checked = readVariantFlag(instance, 'Coché') ? ' :model-value="true"' : ''
      const disabled = readVariantFlag(instance, 'Désactivé') ? ' disabled' : ''
      return {
        imports: ["import DsfrToggleSwitch from '@gouvminint/vue-dsfr/DsfrToggleSwitch.vue'"],
        example: figma.code`<DsfrToggleSwitch label="${label}"${hint}${showStatus}${checked}${disabled}${leftAligned ? ' label-left' : ''}${severity} />`,
      }
    }
    const position = leftAligned ? ', labelLeft: true' : ''
    const switches = toggles
      .map((t) => `    { label: '${escapeAttribute(escapeJsString(t.label))}'${t.hint ? `, hint: '${escapeAttribute(escapeJsString(t.hint))}'` : ''}${t.checked ? ', modelValue: true' : ''}${position} }`)
      .join(',\n')
    return {
      imports: ["import DsfrToggleSwitchGroup from '@gouvminint/vue-dsfr/DsfrToggleSwitchGroup.vue'"],
      example: figma.code`<DsfrToggleSwitchGroup
  legend="${escapeAttribute(legend)}"
  :toggle-switches="[
${switches}
  ]"${severity}
/>`,
    }
  },
})

export default {
  id: `toggle-${kind}`,
  ...rendered,
  metadata: { nestable: true },
}

// Champ de saisie DSFR : sets Groupe et Section (jeu de champs dans un fieldset). Le champ seul et
// son élément de saisie ont leurs propres templates (input-field.figma.batch.ts,
// input-element.figma.batch.ts), qui lisent les atomes imbriqués (libellé, message).
// Focus = pseudo-état, ignoré. « Rempli » ne porte pas de sévérité de message. Groupe : légende et
// libellés des champs « Champ N » lus depuis le design ; message lu dans son atome en Valide ou
// Erreur seulement, « Message d'information » non lu. Vue : DsfrFieldset n'a pas de prop de
// message, le groupe de messages DSFR est ajouté dans le contenu. La description de la légende est
// lue dans son atome : `hint` en Angular et Vue, `fr-hint-text` dans la légende en HTML et React.
// Section : titre lu dans « Tire de section », puis chaque groupe inclus lu dans ses atomes (légende,
// description, libellés), sans passer par son template, avec des identifiants préfixés par le numéro
// de groupe.
// Section : propriétés Figma nommées « Tire de section » (coquille) et « Disable » (nom resté en
// anglais), conservées telles quelles, vérifiées via get_design_context sur ce node
// (node-id=14823-199333).
// React : `Input` n'a pas de composant Fieldset générique pour grouper des <Input> : Groupe et
// Section utilisent un <fieldset> HTML brut avec des <Input /> react-dsfr à l'intérieur (même
// simplification que <dsfr-fieldset> de ngx-dsfr).
// Vue : DsfrFieldset (Groupe/Section) ne porte ni `disabled` ni classe d'état dédiés : ce sont des
// attributs HTML natifs qui retombent (fallthrough) sur la balise `<fieldset>` racine, y compris
// une classe `fr-fieldset--error`/`--valid` qui se fusionne avec la classe interne.
import figma from 'figma'
import type { InstanceHandle } from 'figma'
import { findAtom, findAtoms, readLabelAtom, readMessageAtom } from '../_shared/form'
import { readEnum, readVariantFlag } from '../_shared/read'
import { renderFor } from '../_shared/stack'
import { escapeAttribute, escapeText } from '../_shared/text'

const instance = figma.selectedInstance
const { stack, kind } = figma.batch as { stack: string; kind: 'group' | 'section' }

const FIELD_NAME = /^⚙️ Varier les propriétés - Champ \d+$/
const LABEL_NAME = '⚙️ Varier les propriétés - Libellé'

const state = kind === 'group'
  ? readEnum(instance, 'État', { Défaut: 'none', Rempli: 'none', Erreur: 'error', Valide: 'valid' } as const)
  : 'none'
const disabled = kind === 'group' ? readVariantFlag(instance, 'Désactivé') : readVariantFlag(instance, 'Disable')
const legend = kind === 'section' ? instance.getString('Tire de section') : 'Légende du groupe'

const GROUP_NAME = /^⚙️ Varier les propriétés - Champ de saisie - Groupe \d+$/

/** Légende, description et libellés des champs d'un groupe, lus dans ses atomes. */
function readFieldGroup(group: InstanceHandle, fallbackLegend: string) {
  const { text: legend, hint: legendHint } = readLabelAtom(findAtom(group, '⚙️ Varier les propriétés - Légende'), 'Légende', fallbackLegend)
  const fields = findAtoms(group, FIELD_NAME).map((field, index) => {
    const labelAtom = findAtom(field, LABEL_NAME)
    return { index: index + 1, label: labelAtom ? labelAtom.getString('Libellé') : `Champ ${index + 1}` }
  })
  return { legend, legendHint, fields }
}

// Message du groupe lu seulement en Valide ou Erreur ; « Message d'information » n'est pas lu.
const message = state === 'none'
  ? ''
  : readMessageAtom(findAtom(instance, 'Message de formulaire'), state === 'valid' ? 'Texte de validation' : "Texte d'erreur")
const labelledBy = kind === 'group' ? `input-${kind}-legend input-group-messages` : `input-${kind}-legend`

const { legend: groupLegend, legendHint: groupLegendHint, fields: groupFields } = readFieldGroup(instance, 'Légende du groupe')
const fields = kind === 'group' ? groupFields.map((field) => ({ name: `input-${field.index}`, label: field.label })) : []

const sectionGroups = kind === 'section'
  ? instance
    .findConnectedInstances((node) => GROUP_NAME.test(node.name.trim()))
    .filter((node): node is InstanceHandle => node.type === 'INSTANCE')
    .map((group, index) => ({ index: index + 1, ...readFieldGroup(group, `Groupe ${index + 1}`) }))
  : []

const rendered = renderFor(stack, {
  angular: () => {
    if (kind === 'section') {
      const fieldLines = (group: (typeof sectionGroups)[number]) =>
        group.fields.map((field) => `\n    <dsfr-form-input *fieldsetElement label="${escapeAttribute(field.label)}" name="input-${group.index}-${field.index}"></dsfr-form-input>`).join('')
      const groupBlocks = sectionGroups.map((group) => {
        const legendHintAttr = group.legendHint ? ` hint="${escapeAttribute(group.legendHint)}"` : ''
        return `  <dsfr-fieldset *fieldsetElement legend="${escapeAttribute(group.legend)}"${legendHintAttr}>${fieldLines(group)}
  </dsfr-fieldset>`
      })
      return {
        imports: ["import { DsfrFormInputComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
        example: figma.code`<dsfr-fieldset legend="${escapeAttribute(legend)}"${disabled ? ' [disabled]="true"' : ''}>
${groupBlocks.join('\n')}
</dsfr-fieldset>`,
      }
    }
    const severity = state === 'none' ? '' : ` message="${escapeAttribute(message)}" messageSeverity="${state}"`
    const fieldLines = fields.map((f) => `\n  <dsfr-form-input *fieldsetElement label="${escapeAttribute(f.label)}" name="${f.name}"></dsfr-form-input>`).join('')
    const legendHint = groupLegendHint ? ` hint="${escapeAttribute(groupLegendHint)}"` : ''
    return {
      imports: ["import { DsfrFormInputComponent, DsfrFormFieldsetComponent } from '@edugouvfr/ngx-dsfr'"],
      example: figma.code`<dsfr-fieldset legend="${escapeAttribute(groupLegend)}"${legendHint}${disabled ? ' [disabled]="true"' : ''}${severity}>${fieldLines}
</dsfr-fieldset>`,
    }
  },
  html: () => {
    if (kind === 'section') {
      const dis = disabled ? ' disabled' : ''
      const fieldBlocks = (group: (typeof sectionGroups)[number]) =>
        group.fields.map((field) => `      <div class="fr-fieldset__element">
        <div class="fr-input-group">
          <label class="fr-label" for="input-${group.index}-${field.index}">${escapeText(field.label)}</label>
          <input class="fr-input" type="text" id="input-${group.index}-${field.index}" name="input-${group.index}-${field.index}" />
        </div>
      </div>`).join('\n')
      const groupBlocks = sectionGroups.map((group) => {
        const legendHintBlock = group.legendHint
          ? `\n        <span class="fr-hint-text">${escapeText(group.legendHint)}</span>\n      `
          : ''
        return `  <div class="fr-fieldset__element">
    <fieldset class="fr-fieldset" id="input-section-group-${group.index}" aria-labelledby="input-section-group-${group.index}-legend">
      <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="input-section-group-${group.index}-legend">${escapeText(group.legend)}${legendHintBlock}</legend>
${fieldBlocks(group)}
    </fieldset>
  </div>`
      })
      return {
        example: figma.code`<fieldset class="fr-fieldset" id="input-section" aria-labelledby="input-section-legend"${dis}>
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="input-section-legend">${escapeText(legend)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
      }
    }
    const stateClass = { none: '', error: ' fr-fieldset--error', valid: ' fr-fieldset--valid' }[state]
    const dis = disabled ? ' disabled' : ''
    const fieldBlocks = fields.map((f) => `
  <div class="fr-fieldset__element">
    <div class="fr-input-group">
      <label class="fr-label" for="${f.name}">${escapeText(f.label)}</label>
      <input class="fr-input" type="text" id="${f.name}" name="${f.name}"${dis} />
    </div>
  </div>`).join('')
    const legendHint = groupLegendHint
      ? `\n    <span class="fr-hint-text">${escapeText(groupLegendHint)}</span>\n  `
      : ''
    const messageBlock = `\n  <div class="fr-messages-group" id="input-group-messages" aria-live="polite">${message ? `\n    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>\n  ` : ''}</div>`
    return {
      example: figma.code`<fieldset class="fr-fieldset${stateClass}" id="input-${kind}" aria-labelledby="${labelledBy}">
  <legend class="fr-fieldset__legend fr-fieldset__legend--regular" id="input-${kind}-legend">${escapeText(groupLegend)}${legendHint}</legend>${fieldBlocks}${messageBlock}
</fieldset>`,
    }
  },
  react: () => {
    if (kind === 'section') {
      const dis = disabled ? ' disabled' : ''
      const fieldBlocks = (group: (typeof sectionGroups)[number]) =>
        group.fields.map((field) => `      <div className="fr-fieldset__element">
        <Input label="${escapeAttribute(field.label)}" nativeInputProps={{ name: 'input-${group.index}-${field.index}' }} />
      </div>`).join('\n')
      const groupBlocks = sectionGroups.map((group) => {
        const legendHintBlock = group.legendHint
          ? `\n        <span class="fr-hint-text">${escapeText(group.legendHint)}</span>\n      `
          : ''
        return `  <div className="fr-fieldset__element">
    <fieldset className="fr-fieldset" id="input-section-group-${group.index}" aria-labelledby="input-section-group-${group.index}-legend">
      <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="input-section-group-${group.index}-legend">${escapeText(group.legend)}${legendHintBlock}</legend>
${fieldBlocks(group)}
    </fieldset>
  </div>`
      })
      return {
        imports: ["import { Input } from '@codegouvfr/react-dsfr/Input'"],
        example: figma.code`<fieldset className="fr-fieldset" id="input-section" aria-labelledby="input-section-legend"${dis}>
  <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="input-section-legend">${escapeText(legend)}</legend>
${groupBlocks.join('\n')}
</fieldset>`,
      }
    }
    const stateClass = { none: '', error: ' fr-fieldset--error', valid: ' fr-fieldset--valid' }[state]
    const dis = disabled ? ' disabled' : ''
    const fieldBlocks = fields.map((f) => `
  <div className="fr-fieldset__element">
    <Input label="${escapeAttribute(f.label)}" nativeInputProps={{ name: '${f.name}' }}${dis} />
  </div>`).join('')
    const legendHint = groupLegendHint
      ? `\n    <span class="fr-hint-text">${escapeText(groupLegendHint)}</span>\n  `
      : ''
    const messageBlock = `
  <div className="fr-messages-group" id="input-group-messages" aria-live="polite">${message ? `
    <p className="fr-message fr-message--${state}">${escapeText(message)}</p>
  ` : ''}</div>`
    return {
      imports: ["import { Input } from '@codegouvfr/react-dsfr/Input'"],
      example: figma.code`<fieldset className="fr-fieldset${stateClass}" id="input-${kind}" aria-labelledby="${labelledBy}">
  <legend className="fr-fieldset__legend fr-fieldset__legend--regular" id="input-${kind}-legend">${escapeText(groupLegend)}${legendHint}</legend>${fieldBlocks}${messageBlock}
</fieldset>`,
    }
  },
  vue: () => {
    if (kind === 'section') {
      const fieldLines = (group: (typeof sectionGroups)[number]) =>
        group.fields.map((field) => `\n    <DsfrInput label="${escapeAttribute(field.label)}" name="input-${group.index}-${field.index}" />`).join('')
      const groupBlocks = sectionGroups.map((group) => {
        const legendHintAttr = group.legendHint ? ` hint="${escapeAttribute(group.legendHint)}"` : ''
        return `  <DsfrFieldset legend="${escapeAttribute(group.legend)}"${legendHintAttr}>${fieldLines(group)}
  </DsfrFieldset>`
      })
      return {
        imports: [
          "import DsfrInput from '@gouvminint/vue-dsfr/DsfrInput.vue'",
          "import DsfrFieldset from '@gouvminint/vue-dsfr/DsfrFieldset.vue'",
        ],
        example: figma.code`<DsfrFieldset legend="${escapeAttribute(legend)}"${disabled ? ' disabled' : ''}>
${groupBlocks.join('\n')}
</DsfrFieldset>`,
      }
    }
    const severityClass = { none: '', error: ' class="fr-fieldset--error"', valid: ' class="fr-fieldset--valid"' }[state]
    const legendHint = groupLegendHint ? ` hint="${escapeAttribute(groupLegendHint)}"` : ''
    const fieldLines = fields.map((f) => `\n  <DsfrInput label="${escapeAttribute(f.label)}" name="${f.name}" />`).join('')
    return {
      imports: [
        "import DsfrInput from '@gouvminint/vue-dsfr/DsfrInput.vue'",
        "import DsfrFieldset from '@gouvminint/vue-dsfr/DsfrFieldset.vue'",
      ],
      example: figma.code`<DsfrFieldset legend="${escapeAttribute(groupLegend)}"${legendHint}${disabled ? ' disabled' : ''}${severityClass}>${fieldLines}${message ? `
  <div class="fr-messages-group" aria-live="polite">
    <p class="fr-message fr-message--${state}">${escapeText(message)}</p>
  </div>` : ''}
</DsfrFieldset>`,
    }
  },
})

export default {
  id: `input-${kind}`,
  ...rendered,
  metadata: { nestable: true },
}

// Lecture partagée du bouton radio riche, utilisée par l'item, le groupe et la section : options
// d'un groupe (libellé, description, option cochée, pictogramme) et placeholders de pictogramme.
// L'illustration du design est un échange d'instance non code-connecté (pictogrammes DSFR) : on ne
// la lit pas, un chemin de pictogramme générique est posé quand « Pictogramme » est actif.
import type { InstanceHandle } from 'figma'
import { findAtom, findAtoms, readLabelAtom } from '../_shared/form'
import { readVariantFlag } from '../_shared/read'

export interface RichOption {
  index: number
  text: string
  hint: string
  checked: boolean
  pictogram: boolean
}

export interface RichGroup {
  legend: string
  legendHint: string
  options: RichOption[]
  checkedIndex: number | undefined
}

const OPTION_NAME = /^⚙️ Varier les propriétés - Bouton radio riche \d+$/
const LABEL_NAME = '⚙️ Varier les propriétés - Libellé'

/** Libellé et description d'une option (ou de l'item seul), lus dans son atome « Libellé ». */
export function readRichLabel(option: InstanceHandle, fallback: string): { text: string; hint: string } {
  return readLabelAtom(findAtom(option, LABEL_NAME), 'Libellé', fallback)
}

/** Légende et options d'un groupe, lues dans ses atomes. */
export function readRichGroup(group: InstanceHandle, fallbackLegend: string): RichGroup {
  const { text: legend, hint: legendHint } = readLabelAtom(findAtom(group, '⚙️ Varier les propriétés - Légende'), 'Légende', fallbackLegend)
  const options = findAtoms(group, OPTION_NAME).map((option, index) => ({
    index: index + 1,
    checked: readVariantFlag(option, 'Coché'),
    pictogram: option.getBoolean('Pictogramme'),
    ...readRichLabel(option, `Option ${index + 1}`),
  }))
  return { legend, legendHint, options, checkedIndex: options.find((option) => option.checked)?.index }
}

/** Entrée d'option Angular (`DsfrRadioRich.artworkFilePath`). */
export const ANGULAR_ARTWORK = `, artworkFilePath: 'assets/artwork/pictograms/system/system.svg'`

/** Entrée d'option React (react-dsfr bascule en mode riche dès qu'une option porte `illustration`). */
export const REACT_ILLUSTRATION = `, illustration: <img src='/artwork/pictograms/system/system.svg' alt='' aria-hidden='true' />`

/** Entrée d'option Vue (DsfrRadioButtonSet en mode `rich`). */
export const VUE_ARTWORK = `, img: '/pictograms/system/system.svg', imgTitle: 'Illustration'`

/** Bloc HTML du pictogramme, précédé d'un saut de ligne, indenté de `indent`. */
export function htmlPictogram(indent: string): string {
  return [
    '',
    `${indent}<div class="fr-radio-rich__pictogram">`,
    `${indent}  <svg aria-hidden="true" class="fr-artwork" viewBox="0 0 80 80" width="80px" height="80px">`,
    `${indent}    <use class="fr-artwork-decorative" href="/artwork/pictograms/system/system.svg#artwork-decorative"></use>`,
    `${indent}    <use class="fr-artwork-minor" href="/artwork/pictograms/system/system.svg#artwork-minor"></use>`,
    `${indent}    <use class="fr-artwork-major" href="/artwork/pictograms/system/system.svg#artwork-major"></use>`,
    `${indent}  </svg>`,
    `${indent}</div>`,
  ].join('\n')
}

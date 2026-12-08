// Lecture des atomes de formulaire du design (libellé, légende, message), communs aux familles.
// `findLayers` traverse les cadres mais pas les instances imbriquées : un atome masqué à
// l'intérieur d'un sous-composant (message d'une option, par exemple) n'est donc pas pris.
import type { InstanceHandle } from 'figma'

/** Nom de calque comparable : espaces de bord retirées, espaces internes multiples réduites à une. */
function normalizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim()
}

/** Premier atome d'instance nommé `name` (espaces normalisées, comme dans le design). */
export function findAtom(instance: InstanceHandle, name: string): InstanceHandle | undefined {
  const found = instance.findLayers((node) => node.type === 'INSTANCE' && normalizeName(node.name) === name)[0]
  return found?.type === 'INSTANCE' ? found : undefined
}

/** Atomes d'instance dont le nom (espaces normalisées) suit `pattern`, dans l'ordre des calques. */
export function findAtoms(instance: InstanceHandle, pattern: RegExp): InstanceHandle[] {
  return instance
    .findLayers((node) => node.type === 'INSTANCE' && pattern.test(normalizeName(node.name)))
    .filter((node): node is InstanceHandle => node.type === 'INSTANCE')
}

/**
 * Texte et description d'un atome « Libellé » ou « Légende » : `textProperty` vaut « Libellé » ou
 * « Légende ». La description est vide quand « Description additionnel » est désactivé.
 */
export function readLabelAtom(atom: InstanceHandle | undefined, textProperty: string, fallback: string): { text: string; hint: string } {
  if (!atom) return { text: fallback, hint: '' }
  const hint = atom.getBoolean('Description additionnel') ? atom.getString('Texte de description additionnel') : ''
  return { text: atom.getString(textProperty), hint }
}

/** Texte d'un atome « Message de formulaire », ou `fallback` quand le design n'en a pas. */
export function readMessageAtom(atom: InstanceHandle | undefined, fallback: string): string {
  return atom ? atom.getString('Message') : fallback
}

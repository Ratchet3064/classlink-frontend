/**
 * The character on an institute's letter tile: the first letter or digit of its name, upper case
 * ("Vertex Academy" -> "V", "@Home Tuition" -> "H", "1st Choice" -> "1"). Null when the name has
 * neither, so the tile shows the ClassLink mark instead.
 */
export function instituteInitial(name: string): string | null {
  const first = name.match(/[\p{L}\p{N}]/u)
  return first ? first[0].toLocaleUpperCase() : null
}

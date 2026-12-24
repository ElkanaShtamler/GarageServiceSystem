export const normalizePlate = (value: string) => value.replace(/[-\s]/g, '')

export const isValidPlate = (plate: string) => /^[0-9]{7,8}$/.test(plate)

/** 1234567 becomes 12-345-67 and 12345678 becomes 123-45-678, as printed on Israeli plates. */
export function formatPlate(plate: string): string {
  return plate.length === 8
    ? plate.replace(/^(\d{3})(\d{2})(\d{3})$/, '$1-$2-$3')
    : plate.replace(/^(\d{2})(\d{3})(\d{2})$/, '$1-$2-$3')
}

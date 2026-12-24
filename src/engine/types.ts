export type V3 = [number, number, number]
/** Eight groups per form. Short arrays are padded with their last value. */
export type Per = number | number[]

export interface Label { id: string; text: string; at: V3 }

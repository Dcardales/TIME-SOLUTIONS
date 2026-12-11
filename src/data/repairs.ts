export const repairCategories = {
  televisores: 'Televisores',
  electronica: 'Electrónica',
  sonido: 'Equipos de sonido',
  cctv: 'CCTV',
  mantenimiento: 'Mantenimiento',
  multiservicios: 'Multiservicios',
} as const;

export type RepairCategory = keyof typeof repairCategories;

export interface RepairImage {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface Repair {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: RepairCategory;
  readonly brand?: string;
  readonly model?: string;
  readonly description: string;
  readonly problem?: string;
  readonly solution?: string;
  readonly result: string;
  readonly coverImage: RepairImage;
  readonly beforeImage?: RepairImage;
  readonly afterImage?: RepairImage;
  readonly gallery?: readonly RepairImage[];
  readonly completedAt?: string;
  readonly featured: boolean;
}

// Agrega únicamente trabajos verificables con fotografías autorizadas.
export const repairs: readonly Repair[] = [];

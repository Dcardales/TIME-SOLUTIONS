interface WorkPhoto {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

// Agrega únicamente fotografías de trabajos reales con autorización de uso.
export const gallery: readonly WorkPhoto[] = [];

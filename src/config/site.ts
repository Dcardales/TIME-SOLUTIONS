interface Business {
  name: string;
  tagline: string;
  description: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  country?: string;
  city?: string;
  address?: string;
  hours?: string;
  coverage?: string;
  publicUrl?: string;
  socials: readonly { label: string; url: string }[];
}

export const site: Business = {
  name: 'TIME SOLUTIONS',
  tagline: 'Electrónica y Multiservicios',
  description: 'Diagnóstico, reparación y mantenimiento de equipos electrónicos e instalación de sistemas de seguridad para hogares y negocios.',
  country: 'Colombia',
  whatsapp: '+57 321 557 6118',
  socials: [],
};

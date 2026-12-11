import type { services } from '../data/services';
import { asset } from '../utils/assets';

interface ImageFile {
  path: string;
  width: number;
  height: number;
}

interface ResponsiveImage {
  small: ImageFile;
  main: ImageFile;
  position: string;
}

interface HeroImage extends ResponsiveImage {
  alt: string;
}

interface ServiceImage extends ImageFile {
  alt: string;
  position?: string;
}

type ServiceId = (typeof services)[number]['id'];

export const images: {
  hero: { desktop: HeroImage; mobile: HeroImage };
  about: ResponsiveImage & { alt: string; caption: string };
  services: Record<ServiceId, ServiceImage>;
} = {
  hero: {
    desktop: {
      small: { path: 'images/hero-640.webp', width: 640, height: 829 },
      main: { path: 'images/hero-900.webp', width: 900, height: 1166 },
      position: '62% 20%',
      alt: 'Técnico con uniforme de TIME SOLUTIONS midiendo componentes de un televisor abierto',
    },
    mobile: {
      small: { path: 'images/hero-mobile-640.webp', width: 640, height: 822 },
      main: { path: 'images/hero-mobile-900.webp', width: 900, height: 1156 },
      position: 'center',
      alt: 'Técnico con visor y uniforme de TIME SOLUTIONS usando un multímetro sobre un televisor abierto',
    },
  },
  about: {
    small: { path: 'images/workbench-480.webp', width: 480, height: 320 },
    main: { path: 'images/workbench-900.webp', width: 900, height: 600 },
    position: 'center',
    alt: 'Banco de reparación electrónica con lupa, multímetro y herramientas junto a un panel',
    caption: 'Fotografía ilustrativa de un banco de reparación electrónica',
  },
  services: {
    televisores: {
      path: 'images/services/televisores.webp', width: 520, height: 258,
      alt: 'Técnico usando puntas de prueba sobre las tarjetas de un televisor abierto',
    },
    electronica: {
      path: 'images/services/electronica.webp', width: 520, height: 258,
      alt: 'Detalle de un circuito impreso y sus componentes',
    },
    cctv: {
      path: 'images/services/cctv.webp', width: 520, height: 258,
      alt: 'Instalador en una escalera ajustando una cámara de seguridad bajo el alero',
    },
    mantenimiento: {
      path: 'images/services/mantenimiento.webp', width: 520, height: 258,
      alt: 'Cepillo de limpieza sobre el ventilador de un equipo',
    },
    diagnostico: {
      path: 'images/services/diagnostico.webp', width: 520, height: 258,
      alt: 'Multímetro digital y puntas de prueba',
    },
    multiservicios: {
      path: 'images/services/multiservicios.webp', width: 520, height: 258,
      alt: 'Herramientas de precisión y componentes electrónicos sobre una mesa',
    },
  },
};

export function imageSrcset({ small, main }: ResponsiveImage): string {
  return `${asset(small.path)} ${small.width}w, ${asset(main.path)} ${main.width}w`;
}

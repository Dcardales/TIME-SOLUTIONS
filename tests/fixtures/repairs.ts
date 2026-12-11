import type { Repair, RepairCategory, RepairImage } from '../../src/data/repairs';
export { repairCategories } from '../../src/data/repairs';

function photo(file: string, alt: string): RepairImage {
  return {
    src: `images/repairs/prueba/${file}.webp`,
    alt,
    width: 640,
    height: 400,
  };
}

const cases = [
  { title: 'Pantalla de prueba', category: 'televisores' },
  { title: 'Circuito de prueba', category: 'electronica' },
  { title: 'Audio de prueba', category: 'sonido' },
  { title: 'Cámara de prueba', category: 'cctv' },
  { title: 'Módulo de prueba', category: 'electronica' },
  { title: 'Monitor de prueba', category: 'televisores' },
  { title: 'Receptor de prueba', category: 'sonido' },
  { title: 'Tarjeta de prueba', category: 'electronica' },
] as const satisfies readonly { title: string; category: RepairCategory }[];

export const repairs: readonly Repair[] = import.meta.env.E2E_REPAIR_FIXTURE === 'populated' ? cases.map(({ title, category }, index) => ({
  id: `prueba-${index + 1}`,
  slug: `trabajo-de-prueba-${index + 1}`,
  title,
  category,
  description: 'Ficha ficticia para validar el diseño del portafolio.',
  result: 'Texto de muestra para verificar la presentación del resultado.',
  coverImage: photo('portada', 'Ilustración de prueba para la portada'),
  featured: index !== 1,
  ...(index === 0 && {
    brand: 'Marca de prueba',
    model: 'T-01',
    problem: 'Ejemplo de descripción de una falla.',
    solution: 'Ejemplo de información técnica sobre una solución.',
    beforeImage: photo('antes', 'Ilustración de prueba para el estado anterior'),
    afterImage: photo('despues', 'Ilustración de prueba para el estado posterior'),
    gallery: [photo('detalle', 'Ilustración adicional de prueba')],
    completedAt: '2026-10-18',
  }),
  ...(index === 2 && {
    afterImage: photo('despues', 'Ilustración de prueba para el estado posterior'),
  }),
})) : [];

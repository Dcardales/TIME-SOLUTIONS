import { Tv, Cpu, Cctv, Wrench, SearchCheck, Settings2 } from '@lucide/astro';

export const services = [
  {
    id: 'televisores',
    title: 'Reparación de televisores',
    description: 'Revisamos Smart TV, LED y LCD con fallas de imagen, sonido o encendido.',
    icon: Tv,
  },
  {
    id: 'electronica',
    title: 'Reparación electrónica',
    description: 'Evaluamos componentes y circuitos para orientar la reparación de tus equipos electrónicos.',
    icon: Cpu,
  },
  {
    id: 'cctv',
    title: 'Sistemas CCTV',
    description: 'Instalamos cámaras, configuramos la videovigilancia y damos mantenimiento al sistema.',
    icon: Cctv,
  },
  {
    id: 'mantenimiento',
    title: 'Mantenimiento electrónico',
    description: 'Revisamos tus equipos y evaluamos el mantenimiento preventivo o correctivo que necesitan.',
    icon: Wrench,
  },
  {
    id: 'diagnostico',
    title: 'Diagnóstico técnico',
    description: 'Identificamos fallas, evaluamos el estado del equipo y te explicamos las opciones de reparación.',
    icon: SearchCheck,
  },
  {
    id: 'multiservicios',
    title: 'Multiservicios',
    description: 'Evaluamos requerimientos específicos y planteamos soluciones técnicas para cada caso.',
    icon: Settings2,
  },
] as const;

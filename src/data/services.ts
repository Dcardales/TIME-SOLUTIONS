import { Tv, Cpu, Cctv, Wrench, SearchCheck, Settings2 } from '@lucide/astro';

export const services = [
  {
    id: 'televisores',
    title: 'Reparación de televisores',
    description: 'Revisamos Smart TV, LED y LCD con fallas de imagen, sonido o encendido.',
    icon: Tv,
    alt: 'Televisor abierto sobre un banco de trabajo',
  },
  {
    id: 'electronica',
    title: 'Reparación electrónica',
    description: 'Evaluamos componentes y circuitos para orientar la reparación de tus equipos electrónicos.',
    icon: Cpu,
    alt: 'Detalle de un circuito impreso y sus componentes',
  },
  {
    id: 'cctv',
    title: 'Sistemas CCTV',
    description: 'Instalamos cámaras, configuramos la videovigilancia y damos mantenimiento al sistema.',
    icon: Cctv,
    alt: 'Cámaras de seguridad fijadas a una pared',
  },
  {
    id: 'mantenimiento',
    title: 'Mantenimiento electrónico',
    description: 'Revisamos tus equipos y evaluamos el mantenimiento preventivo o correctivo que necesitan.',
    icon: Wrench,
    alt: 'Cepillo de limpieza sobre el ventilador de un equipo',
  },
  {
    id: 'diagnostico',
    title: 'Diagnóstico técnico',
    description: 'Identificamos fallas, evaluamos el estado del equipo y te explicamos las opciones de reparación.',
    icon: SearchCheck,
    alt: 'Multímetro digital y puntas de prueba',
  },
  {
    id: 'multiservicios',
    title: 'Multiservicios',
    description: 'Evaluamos requerimientos específicos y planteamos soluciones técnicas para cada caso.',
    icon: Settings2,
    alt: 'Herramientas de precisión y componentes electrónicos sobre una mesa',
  },
] as const;

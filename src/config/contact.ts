import { site } from './site';
import { generalMessage, whatsappNumber, whatsappUrl } from '../utils/whatsapp';

export const number = whatsappNumber(import.meta.env.PUBLIC_WHATSAPP || site.whatsapp);
export const whatsapp = whatsappUrl(number, generalMessage);

export const contactItems = [
  { label: 'WhatsApp', text: number && `+${number}`, href: whatsapp },
  { label: 'Teléfono', text: site.phone, href: site.phone && `tel:${site.phone.replace(/[^+\d]/g, '')}` },
  { label: 'Correo', text: site.email, href: site.email && `mailto:${site.email}` },
  { label: 'Ciudad', text: site.city },
  { label: 'Dirección', text: site.address },
  { label: 'Horario', text: site.hours },
  { label: 'Cobertura', text: site.coverage },
].filter((item) => item.text);

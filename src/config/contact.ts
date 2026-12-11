import { site } from './site';
import { generalMessage, whatsappNumber, whatsappUrl } from '../utils/whatsapp';

const whatsappOverride = import.meta.env.PUBLIC_WHATSAPP;
export const number = whatsappNumber(whatsappOverride ?? site.whatsapp);
export const whatsapp = whatsappUrl(number, generalMessage);

export const contactItems = [
  { label: 'WhatsApp', text: number && (whatsappOverride === undefined ? site.whatsapp : `+${number}`), href: whatsapp },
  { label: 'Teléfono', text: site.phone, href: site.phone && `tel:${site.phone.replace(/[^+\d]/g, '')}` },
  { label: 'Correo', text: site.email, href: site.email && `mailto:${site.email}` },
  { label: 'Ciudad', text: site.city },
  { label: 'Dirección', text: site.address },
  { label: 'Horario', text: site.hours },
  { label: 'Cobertura', text: site.coverage },
].filter((item) => item.text);

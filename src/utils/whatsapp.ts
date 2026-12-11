export function whatsappNumber(value?: string) {
  const formatted = value?.trim();
  if (!formatted || !/^\+?[\d(][\d ()-]*$/.test(formatted)) return undefined;
  const digits = formatted.replace(/\D/g, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : undefined;
}

export function whatsappUrl(number: string | undefined, message: string) {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : undefined;
}

export const generalMessage = 'Hola, TIME SOLUTIONS. Encontré su página web y me gustaría recibir información sobre sus servicios técnicos.';

export function serviceMessage(service: string) {
  return `Hola, TIME SOLUTIONS. Quisiera información sobre este servicio: ${service}.`;
}

export function repairMessage(title: string) {
  return `Hola, TIME SOLUTIONS. Vi el trabajo «${title}» en su portafolio y me gustaría consultar por un caso similar.`;
}

export function quoteMessage(name: string, service: string, details: string) {
  return `Hola, TIME SOLUTIONS. Quisiera solicitar una cotización.\n\nNombre: ${name}\nServicio: ${service}\nDescripción: ${details}`;
}

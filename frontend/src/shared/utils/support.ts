// Contacto de soporte de Fix n' Seven (el equipo que administra la plataforma).
// ⚠ Cámbienlos por los datos reales del equipo antes de presentar.
export const SOPORTE = {
  correo: 'soporte@fixnseven.com',
  whatsapp: '50499999999',            // solo numeros, con codigo de pais (504 = Honduras)
  whatsappTexto: '+504 9999-9999',
  horario: 'Lunes a viernes, 8:00 a.m. a 5:00 p.m.',
  respuesta: 'Respondemos en menos de 24 horas hábiles.',
}

// Cuenta para pagar la mensualidad por transferencia (datos de ejemplo)
export const CUENTA_BANCARIA = {
  banco: 'Banco Atlántida',
  numero: '0000-0000-0000',
  titular: "Fix n' Seven S. de R.L.",
  tipo: 'Cuenta de cheques en dólares',
}

export const soporteWhatsAppUrl = (mensaje: string) =>
  `https://wa.me/${SOPORTE.whatsapp}?text=${encodeURIComponent(mensaje)}`

export const soporteCorreoUrl = (asunto: string) =>
  `mailto:${SOPORTE.correo}?subject=${encodeURIComponent(asunto)}`

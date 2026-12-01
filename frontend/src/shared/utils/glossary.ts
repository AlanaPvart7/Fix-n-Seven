// Explicaciones cortas de los terminos del sistema, en un solo lugar.
// Se usan en los InfoTip (ⓘ) y en la Guia rapida, para que todo diga lo mismo.
export const GLOSARIO = {
  orden: 'La ficha de cada equipo que entra al taller: qué problema trae, quién lo repara, qué se le hizo y cuánto cuesta.',
  certificado: 'Un documento con código QR que dice en qué estado quedó el equipo (nivel y puntaje). Cualquiera lo puede verificar escaneando el QR, sin cuenta.',
  nivel: 'Excelente, Bueno, Regular o Reprobado. Cada nivel tiene un rango de puntaje que usted define en Mi empresa.',
  codigoDueno: 'Código privado que se entrega al dueño del equipo una sola vez. Con él vincula el equipo a su cuenta de comprador. El taller no lo puede volver a ver.',
  codigoVerificacion: 'El código que va debajo del QR. Sirve para abrir la página pública del certificado.',
  transferencia: 'Cuando el dueño vende el equipo, genera un código de un solo uso para que el nuevo dueño lo pase a su cuenta.',
  revocar: 'Anular un certificado (por ejemplo, si se detectó un error). El QR pasa a mostrar "CERTIFICADO NO VÁLIDO".',
  vigencia: 'Cuántos días es válido un certificado desde que se emite. Después aparece como "Vencido".',
  recordatorio: 'Un aviso para llamar al cliente en una fecha (o al llegar a ciertas horas de uso) para su próximo mantenimiento.',
  reporte: 'Un aviso de un comprador que dice que el equipo no coincide con su certificado. El administrador lo revisa y lo acepta o rechaza.',
  perfilPublico: 'Los datos de su taller que aparecen en el catálogo público de talleres: dirección, mapa, teléfono y horario.',
  equipoTaller: 'Un equipo que es del propio taller (por ejemplo, para revender), no de un cliente.',
} as const

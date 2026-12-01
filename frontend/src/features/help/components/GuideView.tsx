import { Link } from 'react-router-dom'
import { PageHeader } from '../../../shared/components/PageHeader'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'

const flujo = [
  { n: 1, titulo: 'Recibir el equipo', quien: 'Recepción', texto: 'Con “Recibir equipo” anota al cliente, el equipo y el problema en un solo formulario. Se crea la orden de servicio.', to: '/app/recibir' },
  { n: 2, titulo: 'Asignar un técnico', quien: 'Recepción', texto: 'En la orden, elija quién lo repara. La orden le aparece al técnico en “Mis órdenes”.' },
  { n: 3, titulo: 'Reparar y anotar los cargos', quien: 'Técnico', texto: 'Registra la mano de obra y los repuestos con su precio. El total se calcula solo.' },
  { n: 4, titulo: 'Cerrar la orden', quien: 'Técnico', texto: 'Cuando termina, describe el trabajo realizado. Ya no se pueden agregar cargos.' },
  { n: 5, titulo: 'Emitir el certificado', quien: 'Técnico', texto: 'Califica el estado del equipo. Se genera un QR público y un código privado que se le entrega al dueño.' },
  { n: 6, titulo: 'Cobrar y entregar', quien: 'Recepción', texto: 'Registra el pago y entrega el equipo con el PDF de la orden (trae el QR).' },
]

const roles = [
  { rol: 'Administrador', puede: 'Todo: además configura el taller (técnicos, tipos de equipo, certificados, perfil público), ve ingresos y resuelve reportes.' },
  { rol: 'Recepción', puede: 'Recibe equipos, registra clientes, asigna técnicos, cobra y programa llamadas de mantenimiento.' },
  { rol: 'Técnico', puede: 'Ve solo sus órdenes, anota trabajos y repuestos, cierra y emite certificados.' },
]

const terminos: { termino: string; texto: string }[] = [
  { termino: 'Orden de servicio', texto: GLOSARIO.orden },
  { termino: 'Certificado', texto: GLOSARIO.certificado },
  { termino: 'Nivel y puntaje', texto: GLOSARIO.nivel },
  { termino: 'Código de verificación', texto: GLOSARIO.codigoVerificacion },
  { termino: 'Código del dueño', texto: GLOSARIO.codigoDueno },
  { termino: 'Código de transferencia', texto: GLOSARIO.transferencia },
  { termino: 'Revocar', texto: GLOSARIO.revocar },
  { termino: 'Vigencia', texto: GLOSARIO.vigencia },
  { termino: 'Recordatorio', texto: GLOSARIO.recordatorio },
  { termino: 'Reporte', texto: GLOSARIO.reporte },
  { termino: 'Perfil público', texto: GLOSARIO.perfilPublico },
]

// Guia rapida: como se trabaja con Fix n' Seven, quien hace que y que significa cada termino
export function GuideView() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader title="Guía rápida" subtitle="Cómo funciona el taller en Fix n' Seven, de la recepción a la entrega." />

      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-800 dark:text-gray-100">El recorrido de un equipo</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {flujo.map((p) => (
            <li key={p.n} className={`${cardClass} p-5`}>
              <div className="mb-2 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500 text-sm font-bold text-white">{p.n}</span>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">{p.quien}</span>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">{p.titulo}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{p.texto}</p>
              {p.to && <Link to={p.to} className={`mt-2 inline-block text-sm ${textLinkClass}`}>Empezar →</Link>}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          En cada orden verá una línea con estos pasos y un recuadro de <strong>“Siguiente paso”</strong> con el botón para hacerlo.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className={`${cardClass} p-5`}>
          <h2 className="mb-4 text-lg font-bold text-gray-800 dark:text-gray-100">Quién hace qué</h2>
          <dl className="space-y-4">
            {roles.map((r) => (
              <div key={r.rol}>
                <dt className="font-semibold text-gray-800 dark:text-gray-100">{r.rol}</dt>
                <dd className="text-sm text-gray-600 dark:text-gray-400">{r.puede}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={`${cardClass} p-5`}>
          <h2 className="mb-4 text-lg font-bold text-gray-800 dark:text-gray-100">Y sus clientes…</h2>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <li>📱 <strong className="text-gray-800 dark:text-gray-100">Escanean el QR</strong> del PDF (o del equipo) y ven el estado certificado, sin crear cuenta.</li>
            <li>🔑 Con el <strong className="text-gray-800 dark:text-gray-100">código del dueño</strong> guardan el equipo en su cuenta, le agregan fotos y lo muestran a quien se lo quiera comprar.</li>
            <li>🔁 Si lo venden, le pasan al comprador un <strong className="text-gray-800 dark:text-gray-100">código de transferencia</strong>.</li>
            <li>⚠️ Si algo no coincide, <strong className="text-gray-800 dark:text-gray-100">reportan el certificado</strong> y el administrador lo revisa.</li>
            <li>🗺️ Encuentran su taller en el <Link to="/talleres" className={textLinkClass}>catálogo público</Link> si usted activa su perfil.</li>
          </ul>
        </div>
      </section>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-4 text-lg font-bold text-gray-800 dark:text-gray-100">Palabras que va a ver</h2>
        <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          {terminos.map((t) => (
            <div key={t.termino}>
              <dt className="font-semibold text-gray-800 dark:text-gray-100">{t.termino}</dt>
              <dd className="text-sm text-gray-600 dark:text-gray-400">{t.texto}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

/**
 * Genera src/lib/cv-snapshot.json con los datos públicos del CV desde Supabase.
 * La página pública usa esta copia cuando Supabase no responde (proyecto pausado).
 * También descarga la foto de perfil a public/ para que se vea sin Supabase.
 *
 * Uso: npm run snapshot   (Supabase debe estar activo)
 * Después: commit y push de src/lib/cv-snapshot.json y public/cv-snapshot-foto.*
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()

// Cargar .env.local si las variables no vienen del entorno
const envPath = join(root, '.env.local')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !key) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(1)
}

const headers = { apikey: key, Authorization: `Bearer ${key}` }

async function get(query) {
  const res = await fetch(`${url}/rest/v1/${query}`, { headers })
  if (!res.ok) throw new Error(`${query} -> HTTP ${res.status}: ${await res.text()}`)
  return res.json()
}

const visibles = 'select=*&visible=eq.true&order=orden.asc'

try {
  const [perfilRows, experiencias, educacion, certificaciones, habilidades] = await Promise.all([
    get('perfil?select=*&limit=1'),
    get(`experiencias?${visibles}`),
    get(`educacion?${visibles}`),
    get(`certificaciones?${visibles}`),
    get(`habilidades?${visibles}`),
  ])

  const perfil = perfilRows[0]
  if (!perfil) throw new Error('La tabla perfil está vacía')

  // Borrar fotos de snapshots anteriores
  const publicDir = join(root, 'public')
  mkdirSync(publicDir, { recursive: true })
  for (const f of readdirSync(publicDir)) {
    if (f.startsWith('cv-snapshot-foto.')) unlinkSync(join(publicDir, f))
  }

  // Copiar la foto a public/ para no depender de Supabase Storage
  if (perfil.foto_url) {
    const res = await fetch(perfil.foto_url)
    if (res.ok) {
      const type = res.headers.get('content-type') || ''
      const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg'
      const file = `cv-snapshot-foto.${ext}`
      writeFileSync(join(publicDir, file), Buffer.from(await res.arrayBuffer()))
      perfil.foto_url = `/${file}`
    } else {
      console.warn(`No se pudo descargar la foto (HTTP ${res.status}); se mantiene la URL original`)
    }
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    data: { perfil, experiencias, educacion, certificaciones, habilidades },
  }
  writeFileSync(join(root, 'src', 'lib', 'cv-snapshot.json'), JSON.stringify(snapshot, null, 2) + '\n')

  console.log(
    `Snapshot generado: ${experiencias.length} experiencias, ${educacion.length} educación, ` +
      `${certificaciones.length} certificaciones, ${habilidades.length} habilidades`
  )
} catch (e) {
  console.error('No se pudo generar el snapshot:', e.message)
  console.error('¿Está activo el proyecto en Supabase?')
  process.exit(1)
}

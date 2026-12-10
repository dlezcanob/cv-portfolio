/**
 * Funciones de acceso a datos del CV desde Supabase.
 */

import { createServerSupabaseClient } from './supabase/server'
import { createPublicSupabaseClient } from './supabase/public'
import snapshotFile from './cv-snapshot.json'
import type { CvData, Perfil, Experiencia, Educacion, Certificacion, Habilidad } from './types'

/** Copia local de los datos públicos, generada con `npm run snapshot`. */
const snapshot = snapshotFile as unknown as { generatedAt: string | null; data: CvData | null }

/** Tiempo máximo de espera a Supabase antes de usar la copia local. */
const SUPABASE_TIMEOUT_MS = 5000

export interface PublicCvResult {
  data: CvData | null
  source: 'supabase' | 'snapshot'
}

/**
 * Datos para la página pública. Si Supabase no responde (por ejemplo, proyecto
 * pausado), devuelve la copia local para que la página siga mostrando el CV.
 */
export async function getPublicCvData(): Promise<PublicCvResult> {
  try {
    const supabase = createPublicSupabaseClient()
    const signal = AbortSignal.timeout(SUPABASE_TIMEOUT_MS)

    const [perfilRes, expRes, eduRes, certRes, habRes] = await Promise.all([
      supabase.from('perfil').select('*').abortSignal(signal).single(),
      supabase.from('experiencias').select('*').eq('visible', true).order('orden', { ascending: true }).abortSignal(signal),
      supabase.from('educacion').select('*').eq('visible', true).order('orden', { ascending: true }).abortSignal(signal),
      supabase.from('certificaciones').select('*').eq('visible', true).order('orden', { ascending: true }).abortSignal(signal),
      supabase.from('habilidades').select('*').eq('visible', true).order('orden', { ascending: true }).abortSignal(signal),
    ])

    const failed = [perfilRes, expRes, eduRes, certRes, habRes].find((r) => r.error)
    if (failed?.error) throw new Error(failed.error.message)
    if (!perfilRes.data) throw new Error('La tabla perfil no devolvió datos')

    return {
      data: {
        perfil: perfilRes.data as Perfil,
        experiencias: (expRes.data || []) as Experiencia[],
        educacion: (eduRes.data || []) as Educacion[],
        certificaciones: (certRes.data || []) as Certificacion[],
        habilidades: (habRes.data || []) as Habilidad[],
      },
      source: 'supabase',
    }
  } catch (e) {
    console.error('Supabase no disponible, se usa la copia local del CV:', e)
    return { data: snapshot.data, source: 'snapshot' }
  }
}

/** Obtiene todos los datos del CV (para PDF y página pública) */
export async function getCvData(): Promise<CvData> {
  const supabase = createServerSupabaseClient()

  const [perfilRes, expRes, eduRes, certRes, habRes] = await Promise.all([
    supabase.from('perfil').select('*').single(),
    supabase.from('experiencias').select('*').eq('visible', true).order('orden', { ascending: true }),
    supabase.from('educacion').select('*').eq('visible', true).order('orden', { ascending: true }),
    supabase.from('certificaciones').select('*').eq('visible', true).order('orden', { ascending: true }),
    supabase.from('habilidades').select('*').eq('visible', true).order('orden', { ascending: true }),
  ])

  return {
    perfil: perfilRes.data as Perfil,
    experiencias: (expRes.data || []) as Experiencia[],
    educacion: (eduRes.data || []) as Educacion[],
    certificaciones: (certRes.data || []) as Certificacion[],
    habilidades: (habRes.data || []) as Habilidad[],
  }
}

/** Obtiene solo el perfil */
export async function getPerfil(): Promise<Perfil | null> {
  const supabase = createServerSupabaseClient()
  const { data } = await supabase.from('perfil').select('*').single()
  return data as Perfil | null
}

/** Obtiene todas las experiencias (incluye no visibles, para admin) */
export async function getAllExperiencias(): Promise<Experiencia[]> {
  const supabase = createServerSupabaseClient()
  const { data } = await supabase.from('experiencias').select('*').order('orden', { ascending: true })
  return (data || []) as Experiencia[]
}

/**
 * API Route para mantener activo el proyecto de Supabase.
 * GET /api/keep-alive — lee datos reales y escribe en la tabla keep_alive
 * (función keep_alive_ping, ver supabase-keep-alive.sql) para registrar actividad
 * y reducir el riesgo de que Supabase pause el proyecto (plan gratuito).
 *
 * Se invoca a diario mediante un Vercel Cron (ver vercel.json).
 * Si CRON_SECRET está configurado, exige el header Authorization: Bearer <CRON_SECRET>.
 */

import { createPublicSupabaseClient } from '@/lib/supabase/public'
import { NextRequest, NextResponse } from 'next/server'

// Evita el cacheo: debe ejecutarse en cada invocación del cron.
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  // Protección opcional: solo permitir si el secreto coincide (Vercel Cron lo envía).
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const auth = request.headers.get('authorization')
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
    }
  }

  const ts = new Date().toISOString()

  try {
    const supabase = createPublicSupabaseClient()

    // Lectura real de filas (no solo un conteo)
    const read = await supabase.from('experiencias').select('id, cargo').limit(5)
    // Escritura real en la base de datos
    const write = await supabase.rpc('keep_alive_ping')

    const errors = [
      read.error && `lectura: ${read.error.message}`,
      write.error && `escritura: ${write.error.message}`,
    ].filter(Boolean)

    if (errors.length > 0) {
      console.error('keep-alive con errores:', errors)
      return NextResponse.json({ ok: false, errors, ts }, { status: 500 })
    }

    return NextResponse.json({ ok: true, rows: read.data?.length ?? 0, last_ping: write.data, ts })
  } catch (e) {
    const error = e instanceof Error ? e.message : 'unknown'
    console.error('keep-alive falló:', error)
    return NextResponse.json({ ok: false, error, ts }, { status: 500 })
  }
}

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  // Initialize Supabase with Service Role Key (to bypass RLS)
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // 1. Define Retention Policy (90 days)
  const days = 90
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  console.log(`Nexum Cleanup: Looking for jobs older than ${cutoffDate.toISOString()}`)

  // 2. Fetch jobs older than 90 days that still have photos
  const { data: oldJobs, error: fetchError } = await supabase
    .from('job')
    .select('id, inspection_photos')
    .lt('created_at', cutoffDate.toISOString())
    .not('inspection_photos', 'is', null)

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), { status: 500 })
  }

  const results = []

  // 3. Process Deletions
  for (const job of oldJobs) {
    if (!job.inspection_photos || job.inspection_photos.length === 0) continue;

    // List files in the bucket for this Job ID (folder)
    const { data: files } = await supabase.storage.from('inspection-photos').list(job.id)

    if (files && files.length > 0) {
      const pathsToDelete = files.map(f => `${job.id}/${f.name}`)
      
      const { error: delError } = await supabase.storage
        .from('inspection-photos')
        .remove(pathsToDelete)

      if (!delError) {
        // Clear the URL array in the DB so we don't scan this job again next week
        await supabase.from('job').update({ inspection_photos: [] }).eq('id', job.id)
        results.push(`Purged ${pathsToDelete.length} photos for Job: ${job.id}`)
      }
    }
  }

  return new Response(JSON.stringify({ 
    status: "Success", 
    processed: oldJobs.length, 
    details: results 
  }), {
    headers: { "Content-Type": "application/json" },
  })
})
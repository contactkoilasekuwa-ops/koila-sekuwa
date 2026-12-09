import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://hsjuklibmexmlnijlzpy.supabase.co'
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY

if (!SECRET_KEY) {
  console.error('Missing SUPABASE_SECRET_KEY env var.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function main() {
  // 1. Ensure storage bucket exists
  const { data: buckets } = await supabase.storage.listBuckets()
  if (!buckets?.some((b) => b.name === 'koila-media')) {
    const { error } = await supabase.storage.createBucket('koila-media', { public: true })
    if (error) console.log('Bucket create note:', error.message)
    else console.log('Created public storage bucket: koila-media')
  } else {
    console.log('Storage bucket koila-media already exists')
  }

  // 2. Ensure initial admin user exists
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@koilasekuwa.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'KoilaAdmin@2026'
  const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers()
  if (listErr) {
    console.log('List users error:', listErr.message)
  } else {
    const exists = usersData.users.some((u) => u.email === adminEmail)
    if (!exists) {
      const { error: createErr } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
      })
      if (createErr) console.log('Create admin error:', createErr.message)
      else console.log(`Created admin user: ${adminEmail}`)
    } else {
      console.log(`Admin user already exists: ${adminEmail}`)
    }
  }

  // 3. Check if tables exist
  const { error: checkErr } = await supabase.from('categories').select('id').limit(1)
  if (checkErr) {
    console.log('TABLES_MISSING:', checkErr.message)
    process.exit(2)
  }
  console.log('Tables exist and are reachable!')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

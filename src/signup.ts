// This public endpoint accepts signups only. Sheet credentials stay in Apps Script.
export const endpoint = 'https://script.google.com/macros/s/AKfycbx2LiqCuw5998jC5F0fm53FAudjxEJObRS67RnaKVOqaiYMhEig2y1LYFiyEUWE5c0WYQ/exec'

export function validEmail(value:string) {
  const email = value.trim().toLowerCase()
  if (email.length > 254 || email.includes('..')) return false
  const [local,domain,...other] = email.split('@')
  if (other.length || !domain || local.length > 64 || local.endsWith('.') ||
      !/^[a-z0-9_][a-z0-9_.+%'-]*$/.test(local)) return false
  const labels = domain.split('.')
  return labels.length > 1 && /^[a-z]{2,63}$/.test(labels.at(-1)!) &&
    labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
}

export async function signup(email:string, website:string, timeoutMs=20000) {
  if (website || !validEmail(email)) return 'invalid'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(),timeoutMs)
  try {
    // A simple POST can follow Google's redirect without a preflight.
    // Only confirm the signup after reading the script's response.
    const response = await fetch(endpoint,{
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({form:'doorman-v1',website,email:email.trim()}),
      signal:controller.signal,
    })
    if (!response.ok) return 'failure'
    const {result} = await response.json()
    if (result === 'saved') return 'saved'
    if (result === 'invalid') return 'invalid'
  } catch { /* Includes connection errors, timeouts and non-JSON responses. */ }
  finally { clearTimeout(timer) }
  return 'failure'
}

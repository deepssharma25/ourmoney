const STORAGE_KEY = 'ourmoney_pin_hash'

async function hashPin(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(pin)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function hasPinSet(): boolean {
  return Boolean(localStorage.getItem(STORAGE_KEY))
}

export function clearPin(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export async function setPin(pin: string): Promise<void> {
  const hash = await hashPin(pin)
  localStorage.setItem(STORAGE_KEY, hash)
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return false
  const hash = await hashPin(pin)
  return hash === stored
}

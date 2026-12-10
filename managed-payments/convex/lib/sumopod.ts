const encoder = new TextEncoder()

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function base64ToBytes(value: string): Uint8Array<ArrayBuffer> {
  const bin = atob(value)
  const bytes = new Uint8Array(new ArrayBuffer(bin.length))
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

export function verifyWebhookToken(expected: string, received: string | null) {
  return received !== null && timingSafeEqual(expected, received)
}

export async function verifySvixSignature(args: {
  secret: string
  id: string | null
  timestamp: string | null
  signature: string | null
  body: string
  now: number
  toleranceSeconds?: number
}): Promise<boolean> {
  const { secret, id, timestamp, signature, body, now } = args
  if (!id || !timestamp || !signature) return false
  const ts = Number(timestamp)
  if (!Number.isFinite(ts)) return false
  if (Math.abs(now / 1000 - ts) > (args.toleranceSeconds ?? 300)) return false
  const key = await crypto.subtle.importKey(
    'raw',
    base64ToBytes(secret.replace(/^whsec_/, '')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(`${id}.${timestamp}.${body}`),
  )
  const expected = bytesToBase64(new Uint8Array(mac))
  return signature
    .split(' ')
    .some((part) => timingSafeEqual(part.split(',')[1] ?? '', expected))
}

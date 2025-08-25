/**
 * RSA educational utilities (using bigint for transparency)
 */

export function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) {
    const temp = b
    b = a % b
    a = temp
  }
  return a
}

export function extendedGcd(a: bigint, b: bigint): { gcd: bigint; x: bigint; y: bigint } {
  if (b === 0n) {
    return { gcd: a, x: 1n, y: 0n }
  }
  
  const { gcd: g, x: x1, y: y1 } = extendedGcd(b, a % b)
  const x = y1
  const y = x1 - (a / b) * y1
  
  return { gcd: g, x, y }
}

export function modularInverse(a: bigint, m: bigint): bigint {
  const { gcd: g, x } = extendedGcd(a, m)
  
  if (g !== 1n) {
    throw new Error('Modular inverse does not exist')
  }
  
  return ((x % m) + m) % m
}

export function modularExponentiation(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus === 1n) return 0n
  
  let result = 1n
  base = base % modulus
  
  while (exponent > 0n) {
    if (exponent % 2n === 1n) {
      result = (result * base) % modulus
    }
    exponent = exponent >> 1n
    base = (base * base) % modulus
  }
  
  return result
}

export function isPrime(n: bigint): boolean {
  if (n < 2n) return false
  if (n === 2n) return true
  if (n % 2n === 0n) return false
  
  for (let i = 3n; i * i <= n; i += 2n) {
    if (n % i === 0n) return false
  }
  
  return true
}

export function generatePrime(bits: number): bigint {
  const min = 2n ** BigInt(bits - 1)
  const max = 2n ** BigInt(bits) - 1n
  
  while (true) {
    const candidate = min + BigInt(Math.floor(Math.random() * Number(max - min)))
    if (isPrime(candidate)) {
      return candidate
    }
  }
}

export function factorize(n: bigint): bigint[] {
  const factors: bigint[] = []
  
  // Trial division for small factors
  for (let i = 2n; i * i <= n; i++) {
    while (n % i === 0n) {
      factors.push(i)
      n = n / i
    }
  }
  
  if (n > 1n) {
    factors.push(n)
  }
  
  return factors
}

export function rsaKeyGeneration(bits: number = 16): {
  p: bigint
  q: bigint
  n: bigint
  phi: bigint
  e: bigint
  d: bigint
} {
  const p = generatePrime(bits / 2)
  const q = generatePrime(bits / 2)
  const n = p * q
  const phi = (p - 1n) * (q - 1n)
  
  // Common choice for e
  let e = 65537n
  if (e >= phi || gcd(e, phi) !== 1n) {
    e = 3n
    while (gcd(e, phi) !== 1n) {
      e += 2n
    }
  }
  
  const d = modularInverse(e, phi)
  
  return { p, q, n, phi, e, d }
}

export function rsaEncrypt(message: bigint, e: bigint, n: bigint): bigint {
  if (message >= n) {
    throw new Error('Message too large for key size')
  }
  return modularExponentiation(message, e, n)
}

export function rsaDecrypt(ciphertext: bigint, d: bigint, n: bigint): bigint {
  return modularExponentiation(ciphertext, d, n)
}

export function stringToNumber(text: string): bigint {
  const bytes = Buffer.from(text, 'utf-8')
  let result = 0n
  
  for (let i = 0; i < bytes.length; i++) {
    result = result * 256n + BigInt(bytes[i])
  }
  
  return result
}

export function numberToString(num: bigint): string {
  if (num === 0n) return '\x00'
  
  const bytes: number[] = []
  let temp = num
  
  while (temp > 0n) {
    bytes.unshift(Number(temp % 256n))
    temp = temp / 256n
  }
  
  return Buffer.from(bytes).toString('utf-8')
}

// Vulnerable RSA scenarios for educational purposes
export function smallPrimesAttack(n: bigint): { p: bigint; q: bigint } | null {
  const factors = factorize(n)
  
  if (factors.length === 2) {
    return { p: factors[0], q: factors[1] }
  }
  
  return null
}

export function lowExponentAttack(c: bigint, e: bigint, n: bigint): bigint | null {
  // When e is small (like 3) and message^e < n, we can take the e-th root
  if (e === 3n) {
    const cubeRoot = nthRoot(c, 3)
    if (modularExponentiation(cubeRoot, e, n) === c) {
      return cubeRoot
    }
  }
  
  return null
}

function nthRoot(x: bigint, n: number): bigint {
  if (n === 1) return x
  if (n === 2) return sqrt(x)
  if (n === 3) return cbrt(x)
  
  // Generic nth root using binary search
  let low = 1n
  let high = x
  
  while (low <= high) {
    const mid = (low + high) / 2n
    const midPowN = mid ** BigInt(n)
    
    if (midPowN === x) return mid
    if (midPowN < x) low = mid + 1n
    else high = mid - 1n
  }
  
  return high
}

function sqrt(x: bigint): bigint {
  if (x === 0n) return 0n
  
  let z = x
  let y = (x + 1n) / 2n
  
  while (y < z) {
    z = y
    y = (y + x / y) / 2n
  }
  
  return z
}

function cbrt(x: bigint): bigint {
  if (x === 0n) return 0n
  
  let low = 1n
  let high = x
  
  while (low <= high) {
    const mid = (low + high) / 2n
    const cube = mid * mid * mid
    
    if (cube === x) return mid
    if (cube < x) low = mid + 1n
    else high = mid - 1n
  }
  
  return high
}

export function commonModulusAttack(
  c1: bigint,
  c2: bigint,
  e1: bigint,
  e2: bigint,
  n: bigint
): bigint | null {
  // When same message is encrypted with different exponents using same modulus
  try {
    const { gcd: g, x, y } = extendedGcd(e1, e2)
    
    if (g !== 1n) return null
    
    let result: bigint
    
    if (x >= 0n && y >= 0n) {
      result = (modularExponentiation(c1, x, n) * modularExponentiation(c2, y, n)) % n
    } else if (x < 0n) {
      const c1Inv = modularInverse(c1, n)
      result = (modularExponentiation(c1Inv, -x, n) * modularExponentiation(c2, y, n)) % n
    } else {
      const c2Inv = modularInverse(c2, n)
      result = (modularExponentiation(c1, x, n) * modularExponentiation(c2Inv, -y, n)) % n
    }
    
    return result
  } catch {
    return null
  }
}

// Helper function to create educational RSA challenges
export function createRSAChallenge(message: string, keySize: number = 16): {
  n: bigint
  e: bigint
  c: bigint
  p?: bigint  // Only included for educational small primes
  q?: bigint
} {
  const { p, q, n, e } = rsaKeyGeneration(keySize)
  const m = stringToNumber(message)
  const c = rsaEncrypt(m, e, n)
  
  return { n, e, c, p, q }
}

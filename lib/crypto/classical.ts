/**
 * Classical cryptography utilities
 */

// English letter frequency analysis
export const ENGLISH_FREQ = {
  A: 8.12, B: 1.49, C: 2.78, D: 4.25, E: 12.02, F: 2.23, G: 2.02, H: 6.09,
  I: 6.97, J: 0.15, K: 0.77, L: 4.03, M: 2.41, N: 6.75, O: 7.51, P: 1.93,
  Q: 0.10, R: 5.99, S: 6.33, T: 9.06, U: 2.76, V: 0.98, W: 2.36, X: 0.15,
  Y: 1.97, Z: 0.07
}

export function calculateIC(text: string): number {
  const counts: Record<string, number> = {}
  let totalLetters = 0
  
  for (const char of text.toUpperCase()) {
    if (/[A-Z]/.test(char)) {
      counts[char] = (counts[char] || 0) + 1
      totalLetters++
    }
  }
  
  if (totalLetters < 2) return 0
  
  let ic = 0
  for (const count of Object.values(counts)) {
    ic += (count * (count - 1)) / (totalLetters * (totalLetters - 1))
  }
  
  return ic
}

export function getLetterFrequency(text: string): Record<string, number> {
  const counts: Record<string, number> = {}
  let totalLetters = 0
  
  for (const char of text.toUpperCase()) {
    if (/[A-Z]/.test(char)) {
      counts[char] = (counts[char] || 0) + 1
      totalLetters++
    }
  }
  
  const frequencies: Record<string, number> = {}
  for (const [letter, count] of Object.entries(counts)) {
    frequencies[letter] = (count / totalLetters) * 100
  }
  
  return frequencies
}

export function vigenereEncrypt(plaintext: string, key: string): string {
  let result = ''
  let keyIndex = 0
  
  for (const char of plaintext.toUpperCase()) {
    if (/[A-Z]/.test(char)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65
      const encrypted = String.fromCharCode(((char.charCodeAt(0) - 65 + shift) % 26) + 65)
      result += encrypted
      keyIndex++
    } else {
      result += char
    }
  }
  
  return result
}

export function vigenereDecrypt(ciphertext: string, key: string): string {
  let result = ''
  let keyIndex = 0
  
  for (const char of ciphertext.toUpperCase()) {
    if (/[A-Z]/.test(char)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65
      const decrypted = String.fromCharCode(((char.charCodeAt(0) - 65 - shift + 26) % 26) + 65)
      result += decrypted
      keyIndex++
    } else {
      result += char
    }
  }
  
  return result
}

export function kasiskiExamination(ciphertext: string, minDistance: number = 3): number[] {
  const distances: number[] = []
  const text = ciphertext.replace(/[^A-Z]/g, '')
  
  for (let len = 3; len <= 5; len++) {
    for (let i = 0; i <= text.length - len; i++) {
      const substring = text.substr(i, len)
      for (let j = i + minDistance; j <= text.length - len; j++) {
        if (text.substr(j, len) === substring) {
          distances.push(j - i)
        }
      }
    }
  }
  
  return distances
}

export function gcd(a: number, b: number): number {
  while (b !== 0) {
    const temp = b
    b = a % b
    a = temp
  }
  return a
}

export function findKeyLength(distances: number[]): number[] {
  const factors: Record<number, number> = {}
  
  for (const distance of distances) {
    for (let i = 2; i <= Math.min(distance, 20); i++) {
      if (distance % i === 0) {
        factors[i] = (factors[i] || 0) + 1
      }
    }
  }
  
  return Object.entries(factors)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([factor]) => parseInt(factor))
}

export function scoreEnglishText(text: string): number {
  const freq = getLetterFrequency(text)
  let score = 0
  
  for (const [letter, percentage] of Object.entries(freq)) {
    const expected = ENGLISH_FREQ[letter as keyof typeof ENGLISH_FREQ] || 0
    score += Math.abs(percentage - expected)
  }
  
  return 100 - score // Higher score = more English-like
}

export function monoalphabeticSubstitution(
  ciphertext: string,
  substitution: Record<string, string>
): string {
  return ciphertext
    .toUpperCase()
    .split('')
    .map(char => substitution[char] || char)
    .join('')
}

export function generateRandomSubstitution(): Record<string, string> {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const shuffled = alphabet.split('').sort(() => Math.random() - 0.5)
  const substitution: Record<string, string> = {}
  
  for (let i = 0; i < alphabet.length; i++) {
    substitution[alphabet[i]] = shuffled[i]
  }
  
  return substitution
}

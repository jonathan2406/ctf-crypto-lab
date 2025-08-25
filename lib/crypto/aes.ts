/**
 * AES utilities for educational purposes
 */

import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

export interface AESResult {
  ciphertext: string
  iv: string
  key: string
}

export function aesEncryptCBC(plaintext: string, key?: Buffer, iv?: Buffer): AESResult {
  const keyBuffer = key || randomBytes(32) // AES-256
  const ivBuffer = iv || randomBytes(16)
  
  const cipher = createCipheriv('aes-256-cbc', keyBuffer, ivBuffer)
  let encrypted = cipher.update(plaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  return {
    ciphertext: encrypted,
    iv: ivBuffer.toString('hex'),
    key: keyBuffer.toString('hex')
  }
}

export function aesDecryptCBC(ciphertext: string, key: string, iv: string): string {
  const keyBuffer = Buffer.from(key, 'hex')
  const ivBuffer = Buffer.from(iv, 'hex')
  
  const decipher = createDecipheriv('aes-256-cbc', keyBuffer, ivBuffer)
  let decrypted = decipher.update(ciphertext, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  return decrypted
}

export function aesEncryptGCM(plaintext: string, key?: Buffer): {
  ciphertext: string
  iv: string
  key: string
  tag: string
} {
  const keyBuffer = key || randomBytes(32) // AES-256
  const ivBuffer = randomBytes(12) // 96-bit IV for GCM
  
  const cipher = createCipheriv('aes-256-gcm', keyBuffer, ivBuffer)
  let encrypted = cipher.update(plaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  const tag = cipher.getAuthTag()
  
  return {
    ciphertext: encrypted,
    iv: ivBuffer.toString('hex'),
    key: keyBuffer.toString('hex'),
    tag: tag.toString('hex')
  }
}

export function aesDecryptGCM(
  ciphertext: string,
  key: string,
  iv: string,
  tag: string
): string {
  const keyBuffer = Buffer.from(key, 'hex')
  const ivBuffer = Buffer.from(iv, 'hex')
  const tagBuffer = Buffer.from(tag, 'hex')
  
  const decipher = createDecipheriv('aes-256-gcm', keyBuffer, ivBuffer)
  decipher.setAuthTag(tagBuffer)
  
  let decrypted = decipher.update(ciphertext, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  return decrypted
}

// Educational demonstration of IV reuse vulnerability
export function demonstrateIVReuse(plaintext1: string, plaintext2: string): {
  ciphertext1: string
  ciphertext2: string
  iv: string
  key: string
  xorResult: string
} {
  const key = randomBytes(32)
  const iv = randomBytes(16) // Same IV for both encryptions (vulnerable!)
  
  const result1 = aesEncryptCBC(plaintext1, key, iv)
  const result2 = aesEncryptCBC(plaintext2, key, iv)
  
  // XOR the two ciphertexts to show the vulnerability
  const cipher1 = Buffer.from(result1.ciphertext, 'hex')
  const cipher2 = Buffer.from(result2.ciphertext, 'hex')
  
  const minLength = Math.min(cipher1.length, cipher2.length)
  const xorResult = Buffer.alloc(minLength)
  
  for (let i = 0; i < minLength; i++) {
    xorResult[i] = cipher1[i] ^ cipher2[i]
  }
  
  return {
    ciphertext1: result1.ciphertext,
    ciphertext2: result2.ciphertext,
    iv: result1.iv,
    key: result1.key,
    xorResult: xorResult.toString('hex')
  }
}

// Educational AES challenge creation
export function createAESChallenge(plaintext: string, mode: 'cbc' | 'gcm' = 'cbc'): {
  challenge: any
  solution: string
} {
  if (mode === 'cbc') {
    const result = aesEncryptCBC(plaintext)
    return {
      challenge: {
        ciphertext: result.ciphertext,
        iv: result.iv,
        mode: 'AES-256-CBC'
      },
      solution: result.key
    }
  } else {
    const result = aesEncryptGCM(plaintext)
    return {
      challenge: {
        ciphertext: result.ciphertext,
        iv: result.iv,
        tag: result.tag,
        mode: 'AES-256-GCM'
      },
      solution: result.key
    }
  }
}

// Vulnerable pattern: ECB mode demonstration (for educational awareness)
export function aesEncryptECB(plaintext: string, key?: Buffer): AESResult {
  const keyBuffer = key || randomBytes(32)
  
  // Pad plaintext to block size
  const blockSize = 16
  const padding = blockSize - (Buffer.from(plaintext).length % blockSize)
  const paddedPlaintext = plaintext + '\x00'.repeat(padding)
  
  const cipher = createCipheriv('aes-256-ecb', keyBuffer, null)
  let encrypted = cipher.update(paddedPlaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  return {
    ciphertext: encrypted,
    iv: '', // ECB doesn't use IV
    key: keyBuffer.toString('hex')
  }
}

export function aesDecryptECB(ciphertext: string, key: string): string {
  const keyBuffer = Buffer.from(key, 'hex')
  
  const decipher = createDecipheriv('aes-256-ecb', keyBuffer, null)
  let decrypted = decipher.update(ciphertext, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  // Remove null padding
  return decrypted.replace(/\x00+$/, '')
}

// Simulate ransomware behavior (EDUCATIONAL ONLY - NOT MALWARE)
export function simulateRansomwareEncryption(data: string): {
  encryptedData: string
  key: string
  iv: string
  note: string
} {
  const result = aesEncryptGCM(data)
  
  const note = `
=== SIMULACIÓN EDUCATIVA DE RANSOMWARE ===

⚠️  ESTO ES SOLO UNA DEMOSTRACIÓN EDUCATIVA ⚠️

Tus datos han sido cifrados con AES-256-GCM.
Sin la clave de descifrado, no podrás recuperar la información.

Clave necesaria para descifrar: [REDACTADA]

NOTA IMPORTANTE: 
- Esto es solo una simulación con fines educativos
- No se han dañado archivos reales
- No es malware real
- Solo demuestra por qué las copias de seguridad son importantes

=== FIN DE LA SIMULACIÓN ===
`
  
  return {
    encryptedData: result.ciphertext + ':' + result.tag,
    key: result.key,
    iv: result.iv,
    note
  }
}

export function simulateRansomwareDecryption(
  encryptedData: string,
  key: string,
  iv: string
): string {
  const [ciphertext, tag] = encryptedData.split(':')
  return aesDecryptGCM(ciphertext, key, iv, tag)
}

// Generate a weak key for educational purposes
export function generateWeakKey(pattern: string): Buffer {
  const key = Buffer.alloc(32)
  const patternBuffer = Buffer.from(pattern)
  
  for (let i = 0; i < key.length; i++) {
    key[i] = patternBuffer[i % patternBuffer.length]
  }
  
  return key
}

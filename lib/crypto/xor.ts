/**
 * XOR cryptography utilities
 */

export function singleByteXor(data: Buffer, key: number): Buffer {
  return Buffer.from(data.map(byte => byte ^ key))
}

export function repeatingKeyXor(data: Buffer, key: Buffer): Buffer {
  return Buffer.from(data.map((byte, index) => byte ^ key[index % key.length]))
}

export function hexToBytes(hex: string): Buffer {
  return Buffer.from(hex, 'hex')
}

export function bytesToHex(bytes: Buffer): string {
  return bytes.toString('hex')
}

export function hammingDistance(buf1: Buffer, buf2: Buffer): number {
  if (buf1.length !== buf2.length) {
    throw new Error('Buffers must be of equal length')
  }
  
  let distance = 0
  for (let i = 0; i < buf1.length; i++) {
    let xor = buf1[i] ^ buf2[i]
    while (xor) {
      distance += xor & 1
      xor >>= 1
    }
  }
  
  return distance
}

export function scoreText(text: string): number {
  // Score based on frequency of common English characters
  const charFreq: Record<string, number> = {
    ' ': 12.02,
    'e': 12.02, 't': 9.10, 'a': 8.12, 'o': 7.68, 'i': 7.31, 'n': 6.95,
    's': 6.28, 'h': 6.09, 'r': 5.99, 'd': 4.25, 'l': 4.03, 'c': 2.78,
    'u': 2.76, 'm': 2.41, 'w': 2.36, 'f': 2.23, 'g': 2.02, 'y': 1.97,
    'p': 1.93, 'b': 1.29, 'v': 0.98, 'k': 0.77, 'j': 0.15, 'x': 0.15,
    'q': 0.10, 'z': 0.07
  }
  
  let score = 0
  for (const char of text.toLowerCase()) {
    score += charFreq[char] || 0
  }
  
  return score
}

export function bruteForceSingleByteXor(ciphertext: string): Array<{
  key: number
  text: string
  score: number
}> {
  const data = hexToBytes(ciphertext)
  const results = []
  
  for (let key = 0; key < 256; key++) {
    try {
      const decrypted = singleByteXor(data, key)
      const text = decrypted.toString('ascii')
      
      // Check if result contains only printable ASCII
      if (/^[\x20-\x7E]*$/.test(text)) {
        const score = scoreText(text)
        results.push({ key, text, score })
      }
    } catch {
      // Skip invalid results
    }
  }
  
  return results.sort((a, b) => b.score - a.score)
}

export function findRepeatingKeySize(ciphertext: Buffer, maxKeySize: number = 40): number[] {
  const keySizeScores = []
  
  for (let keySize = 2; keySize <= Math.min(maxKeySize, ciphertext.length / 2); keySize++) {
    let totalDistance = 0
    let comparisons = 0
    
    // Take multiple samples for better accuracy
    for (let i = 0; i < Math.min(6, Math.floor(ciphertext.length / keySize) - 1); i++) {
      const block1 = ciphertext.slice(i * keySize, (i + 1) * keySize)
      const block2 = ciphertext.slice((i + 1) * keySize, (i + 2) * keySize)
      
      if (block1.length === keySize && block2.length === keySize) {
        totalDistance += hammingDistance(block1, block2)
        comparisons++
      }
    }
    
    if (comparisons > 0) {
      const normalizedDistance = (totalDistance / comparisons) / keySize
      keySizeScores.push({ keySize, score: normalizedDistance })
    }
  }
  
  return keySizeScores
    .sort((a, b) => a.score - b.score)
    .slice(0, 5)
    .map(item => item.keySize)
}

export function breakRepeatingKeyXor(ciphertext: Buffer, keySize: number): {
  key: Buffer
  plaintext: string
} {
  const key = Buffer.alloc(keySize)
  
  // For each position in the key
  for (let i = 0; i < keySize; i++) {
    const block: number[] = []
    
    // Extract every keySize-th byte starting from position i
    for (let j = i; j < ciphertext.length; j += keySize) {
      block.push(ciphertext[j])
    }
    
    // Find the best single-byte XOR key for this block
    const blockBuffer = Buffer.from(block)
    let bestKey = 0
    let bestScore = -1
    
    for (let k = 0; k < 256; k++) {
      try {
        const decrypted = singleByteXor(blockBuffer, k)
        const text = decrypted.toString('ascii')
        
        if (/^[\x20-\x7E]*$/.test(text)) {
          const score = scoreText(text)
          if (score > bestScore) {
            bestScore = score
            bestKey = k
          }
        }
      } catch {
        // Skip invalid results
      }
    }
    
    key[i] = bestKey
  }
  
  const plaintext = repeatingKeyXor(ciphertext, key).toString('ascii')
  return { key, plaintext }
}

export function analyzeRepeatingKeyXor(ciphertext: string): {
  likelyKeySizes: number[]
  results: Array<{ keySize: number; key: Buffer; plaintext: string; score: number }>
} {
  const data = typeof ciphertext === 'string' ? hexToBytes(ciphertext) : ciphertext
  const likelyKeySizes = findRepeatingKeySize(data)
  const results = []
  
  for (const keySize of likelyKeySizes) {
    try {
      const { key, plaintext } = breakRepeatingKeyXor(data, keySize)
      const score = scoreText(plaintext)
      results.push({ keySize, key, plaintext, score })
    } catch {
      // Skip failed attempts
    }
  }
  
  return {
    likelyKeySizes,
    results: results.sort((a, b) => b.score - a.score)
  }
}

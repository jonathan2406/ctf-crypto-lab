/**
 * Encoding utilities for CTF challenges
 */

export function rot13(text: string): string {
  return text.replace(/[A-Za-z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base)
  })
}

export function caesarCipher(text: string, shift: number): string {
  return text.replace(/[A-Za-z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97
    return String.fromCharCode(((char.charCodeAt(0) - base + shift) % 26) + base)
  })
}

export function caesarBruteForce(ciphertext: string): Array<{ shift: number; text: string }> {
  const results = []
  for (let shift = 0; shift < 26; shift++) {
    results.push({
      shift,
      text: caesarCipher(ciphertext, 26 - shift)
    })
  }
  return results
}

export function base64Encode(text: string): string {
  return Buffer.from(text, 'utf-8').toString('base64')
}

export function base64Decode(encoded: string): string {
  return Buffer.from(encoded, 'base64').toString('utf-8')
}

export function hexEncode(text: string): string {
  return Buffer.from(text, 'utf-8').toString('hex')
}

export function hexDecode(hex: string): string {
  return Buffer.from(hex, 'hex').toString('utf-8')
}

export function urlEncode(text: string): string {
  return encodeURIComponent(text)
}

export function urlDecode(encoded: string): string {
  return decodeURIComponent(encoded)
}

export function multiLayerDecode(encoded: string, layers: string[]): string {
  let result = encoded
  
  for (const layer of layers.reverse()) {
    switch (layer.toLowerCase()) {
      case 'base64':
        result = base64Decode(result)
        break
      case 'hex':
        result = hexDecode(result)
        break
      case 'url':
        result = urlDecode(result)
        break
      default:
        throw new Error(`Unknown encoding layer: ${layer}`)
    }
  }
  
  return result
}

// Helper for detecting common encodings
export function detectEncoding(text: string): string[] {
  const detections = []
  
  // Base64 pattern
  if (/^[A-Za-z0-9+/]+=*$/.test(text) && text.length % 4 === 0) {
    detections.push('base64')
  }
  
  // Hex pattern
  if (/^[0-9a-fA-F]+$/.test(text) && text.length % 2 === 0) {
    detections.push('hex')
  }
  
  // URL encoded pattern
  if (/%[0-9a-fA-F]{2}/.test(text)) {
    detections.push('url')
  }
  
  return detections
}

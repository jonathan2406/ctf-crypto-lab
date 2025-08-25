import { describe, it, expect } from 'vitest'
import {
  rot13,
  caesarCipher,
  caesarBruteForce,
  base64Encode,
  base64Decode,
  hexEncode,
  hexDecode,
  urlEncode,
  urlDecode,
  multiLayerDecode,
  detectEncoding
} from '@/lib/crypto/encoding'

describe('Encoding Utilities', () => {
  describe('ROT13', () => {
    it('should encode and decode correctly', () => {
      const input = 'Hello World'
      const encoded = rot13(input)
      const decoded = rot13(encoded)
      
      expect(encoded).toBe('Uryyb Jbeyq')
      expect(decoded).toBe(input)
    })

    it('should preserve non-alphabetic characters', () => {
      const input = 'Hello, World! 123'
      const encoded = rot13(input)
      
      expect(encoded).toBe('Uryyb, Jbeyq! 123')
    })
  })

  describe('Caesar Cipher', () => {
    it('should encode with positive shift', () => {
      const result = caesarCipher('ABC', 3)
      expect(result).toBe('DEF')
    })

    it('should wrap around alphabet', () => {
      const result = caesarCipher('XYZ', 3)
      expect(result).toBe('ABC')
    })

    it('should handle negative shifts', () => {
      const result = caesarCipher('DEF', -3)
      expect(result).toBe('ABC')
    })

    it('should preserve case', () => {
      const result = caesarCipher('AbC', 1)
      expect(result).toBe('BcD')
    })
  })

  describe('Caesar Brute Force', () => {
    it('should return all possible shifts', () => {
      const results = caesarBruteForce('DEF')
      
      expect(results).toHaveLength(26)
      expect(results[0].shift).toBe(0)
      expect(results[0].text).toBe('DEF')
      expect(results[3].shift).toBe(3)
      expect(results[3].text).toBe('ABC')
    })
  })

  describe('Base64', () => {
    it('should encode and decode correctly', () => {
      const input = 'Hello World'
      const encoded = base64Encode(input)
      const decoded = base64Decode(encoded)
      
      expect(encoded).toBe('SGVsbG8gV29ybGQ=')
      expect(decoded).toBe(input)
    })

    it('should handle empty string', () => {
      const encoded = base64Encode('')
      const decoded = base64Decode(encoded)
      
      expect(encoded).toBe('')
      expect(decoded).toBe('')
    })
  })

  describe('Hex Encoding', () => {
    it('should encode and decode correctly', () => {
      const input = 'Hello'
      const encoded = hexEncode(input)
      const decoded = hexDecode(encoded)
      
      expect(encoded).toBe('48656c6c6f')
      expect(decoded).toBe(input)
    })
  })

  describe('URL Encoding', () => {
    it('should encode and decode special characters', () => {
      const input = 'Hello World!'
      const encoded = urlEncode(input)
      const decoded = urlDecode(encoded)
      
      expect(encoded).toBe('Hello%20World!')
      expect(decoded).toBe(input)
    })
  })

  describe('Multi-layer Decoding', () => {
    it('should decode multiple layers in reverse order', () => {
      const original = 'secret'
      
      // Apply layers: base64 -> hex -> url
      const layer1 = base64Encode(original)
      const layer2 = hexEncode(layer1)
      const layer3 = urlEncode(layer2)
      
      // Decode in reverse order
      const decoded = multiLayerDecode(layer3, ['base64', 'hex', 'url'])
      
      expect(decoded).toBe(original)
    })

    it('should throw error for unknown encoding', () => {
      expect(() => {
        multiLayerDecode('test', ['unknown'])
      }).toThrow('Unknown encoding layer: unknown')
    })
  })

  describe('Encoding Detection', () => {
    it('should detect base64', () => {
      const detections = detectEncoding('SGVsbG8=')
      expect(detections).toContain('base64')
    })

    it('should detect hex', () => {
      const detections = detectEncoding('48656c6c6f')
      expect(detections).toContain('hex')
    })

    it('should detect URL encoding', () => {
      const detections = detectEncoding('Hello%20World')
      expect(detections).toContain('url')
    })

    it('should detect multiple encodings', () => {
      const detections = detectEncoding('41414141') // Could be both hex and base64
      expect(detections.length).toBeGreaterThan(0)
    })
  })
})

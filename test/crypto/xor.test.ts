import { describe, it, expect } from 'vitest'
import {
  singleByteXor,
  repeatingKeyXor,
  hexToBytes,
  bytesToHex,
  hammingDistance,
  scoreText,
  bruteForceSingleByteXor,
  findRepeatingKeySize
} from '@/lib/crypto/xor'

describe('XOR Utilities', () => {
  describe('Single Byte XOR', () => {
    it('should XOR data with single byte key', () => {
      const data = Buffer.from('ABC')
      const key = 0x42
      const result = singleByteXor(data, key)
      
      // A (0x41) ^ 0x42 = 0x03
      // B (0x42) ^ 0x42 = 0x00
      // C (0x43) ^ 0x42 = 0x01
      expect(result).toEqual(Buffer.from([0x03, 0x00, 0x01]))
    })

    it('should be reversible', () => {
      const original = Buffer.from('Hello World')
      const key = 42
      const encrypted = singleByteXor(original, key)
      const decrypted = singleByteXor(encrypted, key)
      
      expect(decrypted).toEqual(original)
    })
  })

  describe('Repeating Key XOR', () => {
    it('should XOR with repeating key', () => {
      const data = Buffer.from('ABCDEF')
      const key = Buffer.from('XY')
      const result = repeatingKeyXor(data, key)
      
      // Should repeat key: X, Y, X, Y, X, Y
      expect(result.length).toBe(6)
    })

    it('should be reversible', () => {
      const original = Buffer.from('Hello World')
      const key = Buffer.from('KEY')
      const encrypted = repeatingKeyXor(original, key)
      const decrypted = repeatingKeyXor(encrypted, key)
      
      expect(decrypted).toEqual(original)
    })
  })

  describe('Hex Conversion', () => {
    it('should convert hex to bytes', () => {
      const hex = '48656c6c6f'
      const bytes = hexToBytes(hex)
      
      expect(bytes.toString()).toBe('Hello')
    })

    it('should convert bytes to hex', () => {
      const bytes = Buffer.from('Hello')
      const hex = bytesToHex(bytes)
      
      expect(hex).toBe('48656c6c6f')
    })

    it('should be reversible', () => {
      const original = 'Hello World'
      const bytes = Buffer.from(original)
      const hex = bytesToHex(bytes)
      const backToBytes = hexToBytes(hex)
      
      expect(backToBytes.toString()).toBe(original)
    })
  })

  describe('Hamming Distance', () => {
    it('should calculate hamming distance correctly', () => {
      const buf1 = Buffer.from([0b00000000])
      const buf2 = Buffer.from([0b11111111])
      
      expect(hammingDistance(buf1, buf2)).toBe(8)
    })

    it('should return 0 for identical buffers', () => {
      const buf1 = Buffer.from('Hello')
      const buf2 = Buffer.from('Hello')
      
      expect(hammingDistance(buf1, buf2)).toBe(0)
    })

    it('should throw error for different length buffers', () => {
      const buf1 = Buffer.from('Hello')
      const buf2 = Buffer.from('Hi')
      
      expect(() => hammingDistance(buf1, buf2)).toThrow('Buffers must be of equal length')
    })
  })

  describe('Text Scoring', () => {
    it('should give higher score to English text', () => {
      const englishText = 'the quick brown fox'
      const randomText = 'xqz vwp klmno'
      
      const englishScore = scoreText(englishText)
      const randomScore = scoreText(randomText)
      
      expect(englishScore).toBeGreaterThan(randomScore)
    })

    it('should score common characters higher', () => {
      const commonChars = 'eeeetttaaa'
      const uncommonChars = 'zzzqqqxxx'
      
      const commonScore = scoreText(commonChars)
      const uncommonScore = scoreText(uncommonChars)
      
      expect(commonScore).toBeGreaterThan(uncommonScore)
    })
  })

  describe('Brute Force Single Byte XOR', () => {
    it('should find correct key for English text', () => {
      const plaintext = 'Hello World'
      const key = 42
      const data = Buffer.from(plaintext)
      const encrypted = singleByteXor(data, key)
      const hex = bytesToHex(encrypted)
      
      const results = bruteForceSingleByteXor(hex)
      
      // Should find the correct key in top results
      const correctResult = results.find(r => r.key === key)
      expect(correctResult).toBeDefined()
      expect(correctResult?.text).toBe(plaintext)
    })

    it('should return results sorted by score', () => {
      const results = bruteForceSingleByteXor('deadbeef')
      
      // Should be sorted by score (descending)
      for (let i = 1; i < results.length; i++) {
        expect(results[i-1].score).toBeGreaterThanOrEqual(results[i].score)
      }
    })
  })

  describe('Find Repeating Key Size', () => {
    it('should identify key size patterns', () => {
      const plaintext = 'This is a test message that repeats patterns'
      const key = Buffer.from('KEY')
      const encrypted = repeatingKeyXor(Buffer.from(plaintext), key)
      
      const keySizes = findRepeatingKeySize(encrypted, 10)
      
      // Should include the correct key size (3) in top results
      expect(keySizes).toContain(3)
    })

    it('should return multiple candidate sizes', () => {
      const data = Buffer.from('A'.repeat(100))
      const keySizes = findRepeatingKeySize(data, 20)
      
      expect(keySizes.length).toBeGreaterThan(0)
      expect(keySizes.length).toBeLessThanOrEqual(5)
    })
  })
})

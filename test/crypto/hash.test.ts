import { describe, it, expect } from 'vitest'
import {
  md5,
  sha1,
  sha256,
  lookupHash,
  validateHashSolution,
  COMMON_PASSWORDS,
  COMMON_WORDS
} from '@/lib/crypto/hash'

describe('Hash Utilities', () => {
  describe('Hash Functions', () => {
    it('should generate correct MD5 hash', () => {
      const result = md5('hello')
      expect(result).toBe('5d41402abc4b2a76b9719d911017c592')
    })

    it('should generate correct SHA1 hash', () => {
      const result = sha1('hello')
      expect(result).toBe('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d')
    })

    it('should generate correct SHA256 hash', () => {
      const result = sha256('hello')
      expect(result).toBe('2cf24dba4f21d4288094e430e59c5f93ea3b6e7e3906c6f3a6e5b2f7d2a7e4d2')
    })

    it('should be consistent across calls', () => {
      const input = 'test string'
      
      expect(md5(input)).toBe(md5(input))
      expect(sha1(input)).toBe(sha1(input))
      expect(sha256(input)).toBe(sha256(input))
    })

    it('should produce different hashes for different inputs', () => {
      const input1 = 'hello'
      const input2 = 'world'
      
      expect(md5(input1)).not.toBe(md5(input2))
      expect(sha1(input1)).not.toBe(sha1(input2))
      expect(sha256(input1)).not.toBe(sha256(input2))
    })
  })

  describe('Hash Lookup', () => {
    it('should find common passwords', () => {
      const password = 'password'
      const hash = md5(password)
      const result = lookupHash(hash, 'md5')
      
      expect(result).toBe(password)
    })

    it('should find common words', () => {
      const word = 'the'
      const hash = sha1(word)
      const result = lookupHash(hash, 'sha1')
      
      expect(result).toBe(word)
    })

    it('should return null for unknown hashes', () => {
      const fakeHash = '1234567890abcdef1234567890abcdef'
      const result = lookupHash(fakeHash, 'md5')
      
      expect(result).toBeNull()
    })

    it('should work with custom wordlist', () => {
      const customWordlist = ['secret', 'hidden', 'mystery']
      const word = 'secret'
      const hash = md5(word)
      const result = lookupHash(hash, 'md5', customWordlist)
      
      expect(result).toBe(word)
    })

    it('should handle case insensitive hashes', () => {
      const password = 'password'
      const hash = md5(password).toUpperCase()
      const result = lookupHash(hash, 'md5')
      
      expect(result).toBe(password)
    })
  })

  describe('Hash Validation', () => {
    it('should validate correct solutions', () => {
      const solution = 'password'
      const hash = md5(solution)
      
      expect(validateHashSolution(solution, hash, 'md5')).toBe(true)
    })

    it('should reject incorrect solutions', () => {
      const solution = 'wrong'
      const hash = md5('password')
      
      expect(validateHashSolution(solution, hash, 'md5')).toBe(false)
    })

    it('should work with different algorithms', () => {
      const solution = 'test'
      
      const md5Hash = md5(solution)
      const sha1Hash = sha1(solution)
      const sha256Hash = sha256(solution)
      
      expect(validateHashSolution(solution, md5Hash, 'md5')).toBe(true)
      expect(validateHashSolution(solution, sha1Hash, 'sha1')).toBe(true)
      expect(validateHashSolution(solution, sha256Hash, 'sha256')).toBe(true)
    })
  })

  describe('Wordlists', () => {
    it('should contain common passwords', () => {
      expect(COMMON_PASSWORDS).toContain('password')
      expect(COMMON_PASSWORDS).toContain('123456')
      expect(COMMON_PASSWORDS).toContain('admin')
    })

    it('should contain common words', () => {
      expect(COMMON_WORDS).toContain('the')
      expect(COMMON_WORDS).toContain('and')
      expect(COMMON_WORDS).toContain('for')
    })

    it('should have reasonable lengths', () => {
      expect(COMMON_PASSWORDS.length).toBeGreaterThan(10)
      expect(COMMON_WORDS.length).toBeGreaterThan(50)
    })

    it('should not have duplicates', () => {
      const passwordSet = new Set(COMMON_PASSWORDS)
      const wordSet = new Set(COMMON_WORDS)
      
      expect(passwordSet.size).toBe(COMMON_PASSWORDS.length)
      expect(wordSet.size).toBe(COMMON_WORDS.length)
    })
  })
})

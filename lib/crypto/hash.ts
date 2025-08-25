/**
 * Hash utilities and rainbow table simulation
 */

import { createHash } from 'crypto'

export function md5(input: string): string {
  return createHash('md5').update(input).digest('hex')
}

export function sha1(input: string): string {
  return createHash('sha1').update(input).digest('hex')
}

export function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex')
}

// Common wordlists for educational rainbow table simulation
export const COMMON_PASSWORDS = [
  'password', '123456', 'password123', 'admin', 'letmein', 'welcome',
  'monkey', '1234567890', 'qwerty', 'abc123', 'Password1', 'iloveyou',
  'princess', 'rockyou', 'football', 'baseball', 'dragon', 'master',
  'shadow', 'michael', 'computer', 'ninja', 'mustang', 'jesus',
  'hello', 'charlie', 'tigger', 'summer', 'jordan', 'superman',
  'harley', 'ranger', 'hunter', 'rainbow', 'secret', 'matrix',
  'flower', 'daniel', 'killer', 'mercedes', 'zxcvbn', 'thomas',
  'robert', 'ferrari', 'success', 'basketball', 'john', 'andrew',
  'october', 'samsung', 'test', 'samsung', 'buster', 'soccer',
  'music', 'money', 'chelsea', 'william', 'angel', 'purple'
]

export const COMMON_WORDS = [
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
  'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy',
  'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'dad', 'mom',
  'cat', 'dog', 'sun', 'car', 'run', 'big', 'red', 'top', 'got', 'hot',
  'lot', 'win', 'yes', 'yet', 'zoo', 'ago', 'air', 'ask', 'ate', 'bad',
  'bag', 'bed', 'box', 'buy', 'cow', 'cry', 'cut', 'eat', 'end', 'far',
  'few', 'fly', 'fun', 'hat', 'hit', 'job', 'key', 'law', 'map', 'oil',
  'own', 'pay', 'run', 'sit', 'six', 'ten', 'try', 'war', 'win', 'arm',
  'art', 'bad', 'bit', 'egg', 'eye', 'fat', 'fit', 'gas', 'gun', 'ice',
  'kid', 'leg', 'lie', 'may', 'net', 'nor', 'pan', 'pot', 'raw', 'row',
  'sad', 'sea', 'sky', 'tax', 'tea', 'tip', 'toy', 'van', 'web', 'wet'
]

export const EXTENDED_WORDLIST = [
  ...COMMON_PASSWORDS,
  ...COMMON_WORDS,
  // Numbers
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  '10', '11', '12', '42', '69', '100', '123', '999',
  // Common variations
  'admin123', 'test123', 'user123', 'guest', 'demo',
  'sample', 'example', 'default', 'temp', 'backup',
  // CTF common
  'flag', 'ctf', 'crypto', 'security', 'hacker', 'pwn'
]

export interface RainbowTableEntry {
  hash: string
  plaintext: string
  algorithm: 'md5' | 'sha1' | 'sha256'
}

export function generateRainbowTable(
  wordlist: string[] = EXTENDED_WORDLIST,
  algorithm: 'md5' | 'sha1' | 'sha256' = 'md5'
): RainbowTableEntry[] {
  const hashFunction = algorithm === 'md5' ? md5 : algorithm === 'sha1' ? sha1 : sha256
  
  return wordlist.map(word => ({
    hash: hashFunction(word),
    plaintext: word,
    algorithm
  }))
}

export function lookupHash(
  targetHash: string,
  algorithm: 'md5' | 'sha1' | 'sha256' = 'md5',
  customWordlist?: string[]
): string | null {
  const wordlist = customWordlist || EXTENDED_WORDLIST
  const hashFunction = algorithm === 'md5' ? md5 : algorithm === 'sha1' ? sha1 : sha256
  
  for (const word of wordlist) {
    if (hashFunction(word) === targetHash.toLowerCase()) {
      return word
    }
  }
  
  return null
}

export function bruteForceHash(
  targetHash: string,
  algorithm: 'md5' | 'sha1' | 'sha256' = 'md5',
  maxLength: number = 4,
  charset: string = 'abcdefghijklmnopqrstuvwxyz0123456789'
): string | null {
  const hashFunction = algorithm === 'md5' ? md5 : algorithm === 'sha1' ? sha1 : sha256
  
  function generateCombinations(length: number): string[] {
    if (length === 1) {
      return charset.split('')
    }
    
    const smaller = generateCombinations(length - 1)
    const combinations = []
    
    for (const char of charset) {
      for (const combination of smaller) {
        combinations.push(char + combination)
      }
    }
    
    return combinations
  }
  
  for (let length = 1; length <= maxLength; length++) {
    const combinations = generateCombinations(length)
    
    for (const combination of combinations) {
      if (hashFunction(combination) === targetHash.toLowerCase()) {
        return combination
      }
    }
  }
  
  return null
}

export function createHashChallenge(
  plaintext: string,
  algorithm: 'md5' | 'sha1' | 'sha256' = 'md5'
): { hash: string; algorithm: string } {
  const hashFunction = algorithm === 'md5' ? md5 : algorithm === 'sha1' ? sha1 : sha256
  
  return {
    hash: hashFunction(plaintext),
    algorithm
  }
}

export function validateHashSolution(
  solution: string,
  targetHash: string,
  algorithm: 'md5' | 'sha1' | 'sha256' = 'md5'
): boolean {
  const hashFunction = algorithm === 'md5' ? md5 : algorithm === 'sha1' ? sha1 : sha256
  return hashFunction(solution) === targetHash.toLowerCase()
}

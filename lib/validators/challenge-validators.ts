/**
 * Challenge validation functions
 * These functions run on the server to validate submissions
 */

import { 
  rot13, 
  caesarCipher, 
  base64Decode, 
  hexDecode, 
  urlDecode,
  multiLayerDecode 
} from '@/lib/crypto/encoding'
import { 
  bruteForceSingleByteXor, 
  analyzeRepeatingKeyXor,
  hexToBytes
} from '@/lib/crypto/xor'
import { 
  lookupHash, 
  validateHashSolution 
} from '@/lib/crypto/hash'
import { 
  factorize, 
  rsaDecrypt, 
  numberToString,
  lowExponentAttack,
  commonModulusAttack
} from '@/lib/crypto/rsa'
import { 
  aesDecryptCBC,
  demonstrateIVReuse
} from '@/lib/crypto/aes'
import { scoreEnglishText } from '@/lib/crypto/classical'

export interface ValidationResult {
  correct: boolean
  message?: string
  flag?: string
}

export async function validateSubmission(
  challengeSlug: string,
  userInput: any,
  metadata: any
): Promise<ValidationResult> {
  switch (challengeSlug) {
    case 'rot13-warmup':
      return validateRot13Challenge(userInput, metadata)
    
    case 'base64-relay':
      return validateBase64RelayChallenge(userInput, metadata)
    
    case 'caesar-unknown-shift':
      return validateCaesarUnknownChallenge(userInput, metadata)
    
    case 'vigenere-short-key':
      return validateVigenereChallenge(userInput, metadata)
    
    case 'monoalphabetic-substitution':
      return validateMonoalphabeticChallenge(userInput, metadata)
    
    case 'single-byte-xor':
      return validateSingleByteXorChallenge(userInput, metadata)
    
    case 'repeating-key-xor':
      return validateRepeatingKeyXorChallenge(userInput, metadata)
    
    case 'md5-commons':
      return validateMD5Challenge(userInput, metadata)
    
    case 'sha1-wordlist':
      return validateSHA1Challenge(userInput, metadata)
    
    case 'tiny-rsa':
      return validateTinyRSAChallenge(userInput, metadata)
    
    case 'low-e-rsa':
      return validateLowERSAChallenge(userInput, metadata)
    
    case 'aes-cbc-iv-reuse':
      return validateAESIVReuseChallenge(userInput, metadata)
    
    default:
      return { correct: false, message: 'Validador no encontrado' }
  }
}

// Encoding challenges
function validateRot13Challenge(userInput: any, metadata: any): ValidationResult {
  const { flag } = userInput
  const { expectedFlag } = metadata
  
  return {
    correct: flag === expectedFlag,
    message: flag === expectedFlag 
      ? '¡Correcto! Has aplicado ROT13 exitosamente.' 
      : 'Incorrecto. Asegúrate de aplicar ROT13 al texto dado.'
  }
}

function validateBase64RelayChallenge(userInput: any, metadata: any): ValidationResult {
  const { decodedString } = userInput
  const { layers, originalText } = metadata
  
  try {
    const result = multiLayerDecode(decodedString, layers)
    const correct = result === originalText
    
    return {
      correct,
      flag: correct ? 'flag{b64_master}' : undefined,
      message: correct 
        ? '¡Excelente! Has decodificado todas las capas correctamente.' 
        : 'El resultado no coincide con el texto original esperado.'
    }
  } catch (error) {
    return {
      correct: false,
      message: 'Error al decodificar. Verifica el formato de entrada.'
    }
  }
}

function validateCaesarUnknownChallenge(userInput: any, metadata: any): ValidationResult {
  const { flag } = userInput
  const { expectedFlag } = metadata
  
  return {
    correct: flag === expectedFlag,
    message: flag === expectedFlag 
      ? '¡Correcto! Has encontrado el desplazamiento correcto.' 
      : 'Incorrecto. Prueba con diferentes desplazamientos de 0-25.'
  }
}

// Classical cipher challenges  
function validateVigenereChallenge(userInput: any, metadata: any): ValidationResult {
  const { plaintext } = userInput
  const { expectedPlaintext, key } = metadata
  
  const correct = plaintext.toUpperCase().replace(/[^A-Z]/g, '') === 
                  expectedPlaintext.toUpperCase().replace(/[^A-Z]/g, '')
  
  return {
    correct,
    flag: correct ? 'flag{vigenere_broken}' : undefined,
    message: correct 
      ? `¡Correcto! La clave era "${key}". Has roto el cifrado de Vigenère.` 
      : 'El texto descifrado no es correcto. Prueba analizando la frecuencia de repeticiones.'
  }
}

function validateMonoalphabeticChallenge(userInput: any, metadata: any): ValidationResult {
  const { plaintext } = userInput
  const { expectedKeywords } = metadata
  
  const submittedText = plaintext.toUpperCase().replace(/[^A-Z\s]/g, '')
  const score = scoreEnglishText(submittedText)
  
  // Check if the text contains expected keywords
  const containsKeywords = expectedKeywords.some((keyword: string) => 
    submittedText.includes(keyword.toUpperCase())
  )
  
  const correct = score > 70 && containsKeywords
  
  return {
    correct,
    flag: correct ? 'flag{frequency_analysis}' : undefined,
    message: correct 
      ? '¡Correcto! Has usado análisis de frecuencia exitosamente.' 
      : `Puntuación de inglés: ${score.toFixed(1)}. Busca patrones de letras frecuentes como E, T, A.`
  }
}

// XOR challenges
function validateSingleByteXorChallenge(userInput: any, metadata: any): ValidationResult {
  const { key } = userInput
  const { ciphertext, expectedKey } = metadata
  
  try {
    const results = bruteForceSingleByteXor(ciphertext)
    const bestResult = results[0]
    
    const correct = parseInt(key) === expectedKey || 
                   (bestResult && bestResult.key === parseInt(key))
    
    return {
      correct,
      flag: correct ? 'flag{single_byte_xor}' : undefined,
      message: correct 
        ? `¡Correcto! La clave era ${expectedKey}. Texto descifrado: "${bestResult?.text}"` 
        : 'Clave incorrecta. Prueba analizando qué clave produce el texto más legible.'
    }
  } catch (error) {
    return {
      correct: false,
      message: 'Error al procesar el XOR. Verifica el formato hexadecimal.'
    }
  }
}

function validateRepeatingKeyXorChallenge(userInput: any, metadata: any): ValidationResult {
  const { key } = userInput
  const { ciphertext, expectedKey } = metadata
  
  try {
    const analysis = analyzeRepeatingKeyXor(ciphertext)
    const correct = key.toLowerCase() === expectedKey.toLowerCase()
    
    return {
      correct,
      flag: correct ? 'flag{repeating_xor}' : undefined,
      message: correct 
        ? `¡Correcto! La clave era "${expectedKey}".` 
        : `Incorrecto. Pista: analiza la distancia de Hamming para encontrar el tamaño de la clave. Longitudes probables: ${analysis.likelyKeySizes.slice(0, 3).join(', ')}`
    }
  } catch (error) {
    return {
      correct: false,
      message: 'Error al analizar el XOR repetido.'
    }
  }
}

// Hash challenges
function validateMD5Challenge(userInput: any, metadata: any): ValidationResult {
  const { password } = userInput
  const { targetHash } = metadata
  
  const correct = validateHashSolution(password, targetHash, 'md5')
  
  return {
    correct,
    flag: correct ? 'flag{md5_cracked}' : undefined,
    message: correct 
      ? '¡Correcto! Has encontrado la preimagen del hash MD5.' 
      : 'Incorrecto. Prueba palabras comunes del diccionario.'
  }
}

function validateSHA1Challenge(userInput: any, metadata: any): ValidationResult {
  const { password } = userInput
  const { targetHash } = metadata
  
  const correct = validateHashSolution(password, targetHash, 'sha1')
  
  return {
    correct,
    flag: correct ? 'flag{sha1_cracked}' : undefined,
    message: correct 
      ? '¡Correcto! Has encontrado la preimagen del hash SHA1.' 
      : 'Incorrecto. Usa el diccionario proporcionado para buscar la contraseña.'
  }
}

// RSA challenges
function validateTinyRSAChallenge(userInput: any, metadata: any): ValidationResult {
  const { message } = userInput
  const { n, e, c, p, q } = metadata
  
  try {
    // Verify that the user found the correct factorization
    const factors = factorize(BigInt(n))
    
    if (factors.length !== 2) {
      return {
        correct: false,
        message: 'No se pudo factorizar n. Asegúrate de que n = p × q.'
      }
    }
    
    // Calculate d from the factors
    const phi = (BigInt(p) - 1n) * (BigInt(q) - 1n)
    
    // Extended GCD to find d
    function extgcd(a: bigint, b: bigint): { gcd: bigint, x: bigint, y: bigint } {
      if (b === 0n) return { gcd: a, x: 1n, y: 0n }
      const { gcd, x: x1, y: y1 } = extgcd(b, a % b)
      return { gcd, x: y1, y: x1 - (a / b) * y1 }
    }
    
    const { x: d } = extgcd(BigInt(e), phi)
    const dPositive = ((d % phi) + phi) % phi
    
    // Decrypt the message
    const decrypted = rsaDecrypt(BigInt(c), dPositive, BigInt(n))
    const decryptedText = numberToString(decrypted)
    
    const correct = message === decryptedText
    
    return {
      correct,
      flag: correct ? 'flag{tiny_rsa_factored}' : undefined,
      message: correct 
        ? `¡Correcto! Factorizaste n = ${p} × ${q} y descifraste el mensaje.` 
        : `Incorrecto. El mensaje descifrado debería ser: "${decryptedText}"`
    }
  } catch (error) {
    return {
      correct: false,
      message: 'Error al validar la factorización RSA.'
    }
  }
}

function validateLowERSAChallenge(userInput: any, metadata: any): ValidationResult {
  const { message } = userInput
  const { n, e, c } = metadata
  
  try {
    // Try low exponent attack
    const result = lowExponentAttack(BigInt(c), BigInt(e), BigInt(n))
    
    if (!result) {
      return {
        correct: false,
        message: 'No se pudo aplicar el ataque de exponente bajo.'
      }
    }
    
    const decryptedText = numberToString(result)
    const correct = message === decryptedText
    
    return {
      correct,
      flag: correct ? 'flag{low_e_attack}' : undefined,
      message: correct 
        ? '¡Correcto! Aplicaste exitosamente el ataque de exponente bajo.' 
        : `Incorrecto. Cuando e es pequeño y m^e < n, puedes calcular la raíz e-ésima directamente.`
    }
  } catch (error) {
    return {
      correct: false,
      message: 'Error al validar el ataque de exponente bajo.'
    }
  }
}

// AES challenges
function validateAESIVReuseChallenge(userInput: any, metadata: any): ValidationResult {
  const { knownFragment } = userInput
  const { expectedFragment, plaintext1, plaintext2 } = metadata
  
  // The challenge demonstrates IV reuse vulnerability
  // When the same IV is used, XOR of ciphertexts reveals XOR of plaintexts
  const correct = knownFragment.toLowerCase().includes(expectedFragment.toLowerCase())
  
  return {
    correct,
    flag: correct ? 'flag{iv_reuse_dangerous}' : undefined,
    message: correct 
      ? '¡Correcto! Has demostrado por qué reutilizar IV es peligroso en CBC.' 
      : 'Incorrecto. Cuando se reutiliza el IV, XOR de los cifrados revela información sobre los plaintexts.'
  }
}

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { 
  rot13, 
  base64Encode, 
  hexEncode, 
  urlEncode,
  caesarCipher
} from '../lib/crypto/encoding'
import { 
  vigenereEncrypt,
  generateRandomSubstitution, 
  monoalphabeticSubstitution 
} from '../lib/crypto/classical'
import { 
  bruteForceSingleByteXor,
  repeatingKeyXor,
  bytesToHex,
  hexToBytes
} from '../lib/crypto/xor'
import { md5, sha1, COMMON_PASSWORDS, COMMON_WORDS } from '../lib/crypto/hash'
import { 
  createRSAChallenge,
  stringToNumber,
  rsaEncrypt
} from '../lib/crypto/rsa'
import { 
  demonstrateIVReuse,
  aesEncryptCBC
} from '../lib/crypto/aes'


const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...')

  // Create users
  console.log('👥 Creando usuarios...')
  
  // NOTA: Estas cuentas son solo para desarrollo/testing
  // En producción, crear usuarios reales y eliminar/desactivar estas cuentas
  const adminPassword = await bcrypt.hash('admin123', 12)
  const studentPassword = await bcrypt.hash('student123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.local' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@demo.local',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  const alice = await prisma.user.upsert({
    where: { email: 'alice@demo.local' },
    update: {},
    create: {
      name: 'Alice Cooper',
      email: 'alice@demo.local',
      password: studentPassword,
      role: 'STUDENT',
    },
  })

  const bob = await prisma.user.upsert({
    where: { email: 'bob@demo.local' },
    update: {},
    create: {
      name: 'Bob Johnson',
      email: 'bob@demo.local',
      password: studentPassword,
      role: 'STUDENT',
    },
  })

  const charlie = await prisma.user.upsert({
    where: { email: 'charlie@demo.local' },
    update: {},
    create: {
      name: 'Charlie Smith',
      email: 'charlie@demo.local',
      password: studentPassword,
      role: 'STUDENT',
    },
  })

  console.log('✅ Usuarios creados')

  // Create challenges
  console.log('🎯 Creando retos...')

  // 1. ENCODING CHALLENGES
  
  // ROT13 Warmup
  const rot13Text = "Pbatengyngvbaf! Lbh unir fbyirq gur EBG13 punyyratr!"
  const rot13Flag = "flag{rot13_basics_mastered}"
  
  await prisma.challenge.upsert({
    where: { slug: 'rot13-warmup' },
    update: {},
    create: {
      title: 'ROT13 Warmup',
      slug: 'rot13-warmup',
      category: 'ENCODING',
      difficulty: 'EASY',
      description: `# ROT13 Warmup

¡Bienvenido a tu primer reto de criptografía! ROT13 es un cifrado de sustitución simple donde cada letra se reemplaza por la letra que está 13 posiciones adelante en el alfabeto.

## Tu Misión

Descifra el siguiente texto usando ROT13:

\`\`\`
${rot13Text}
\`\`\`

Una vez descifrado, encontrarás un mensaje que contiene tu flag. Ingresa la flag completa en el formato \`flag{...}\`.

## Pista
ROT13 es su propio inverso: aplicar ROT13 dos veces devuelve el texto original.`,
      hint: 'A→N, B→O, C→P... ¿puedes ver el patrón?',
      points: 50,
      validatorType: 'STATIC_FLAG',
      metadata: JSON.stringify({
        expectedFlag: rot13Flag,
        ciphertext: rot13Text
      }),
    },
  })

  // Base64 Relay
  const originalText = "crypto_encoding_champion"
  const layer1 = base64Encode(originalText)
  const layer2 = hexEncode(layer1)
  const layer3 = urlEncode(layer2)
  const layer4 = base64Encode(layer3)
  const layer5 = hexEncode(layer4)
  
  await prisma.challenge.upsert({
    where: { slug: 'base64-relay' },
    update: {},
    create: {
      title: 'Base64 Relay Race',
      slug: 'base64-relay',
      category: 'ENCODING',
      difficulty: 'EASY',
      description: `# Base64 Relay Race

Este reto tiene **5 capas** de encoding encadenadas. Debes decodificar capa por capa hasta llegar al texto original.

## El Desafío

Texto codificado:
\`\`\`
${layer5}
\`\`\`

## Capas de Encoding (en orden aplicado)
1. Base64
2. Hexadecimal  
3. URL Encoding
4. Base64
5. Hexadecimal

Decodifica desde la **última capa** hacia la **primera** para obtener el texto original.

## Entrada Requerida
- **decodedString**: El texto completamente decodificado

¿Puedes desenredar todas las capas?`,
      hint: 'Empieza por el final: hex → base64 → url → hex → base64',
      points: 75,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        layers: ['base64', 'hex', 'url', 'base64', 'hex'],
        originalText,
        encodedText: layer5
      }),
    },
  })

  // 2. CLASSICAL CIPHER CHALLENGES

  // Caesar Unknown Shift
  const caesarPlaintext = "THE FLAG IS HIDDEN IN THIS MESSAGE"
  const caesarShift = 7
  const caesarCiphertext = caesarCipher(caesarPlaintext, caesarShift)
  const caesarFlag = "flag{caesar_shift_" + caesarShift + "}"

  await prisma.challenge.upsert({
    where: { slug: 'caesar-unknown-shift' },
    update: {},
    create: {
      title: 'Caesar Unknown Shift',
      slug: 'caesar-unknown-shift',
      category: 'CLASSICAL',
      difficulty: 'EASY',
      description: `# Caesar Unknown Shift

El cifrado César es uno de los más antiguos y simples. Cada letra se desplaza un número fijo de posiciones en el alfabeto.

## Tu Misión

Descifra este mensaje y encuentra la flag:

\`\`\`
${caesarCiphertext}
\`\`\`

No conoces el desplazamiento, ¡pero solo hay 26 posibilidades!

## Estrategia
Prueba todos los desplazamientos posibles (0-25) hasta que encuentres texto legible en inglés.

La flag tiene el formato: \`flag{caesar_shift_X}\` donde X es el número de desplazamiento correcto.`,
      hint: 'Solo hay 26 desplazamientos posibles. ¿Cuál produce texto en inglés?',
      points: 75,
      validatorType: 'STATIC_FLAG',
      metadata: JSON.stringify({
        expectedFlag: caesarFlag,
        ciphertext: caesarCiphertext,
        shift: caesarShift
      }),
    },
  })

  // Vigenère Short Key
  const vigenereKey = "KEY"
  const vigenerePlaintext = "CRYPTOGRAPHY IS THE ART OF WRITING OR SOLVING CODES"
  const vigenereCiphertext = vigenereEncrypt(vigenerePlaintext, vigenereKey)

  await prisma.challenge.upsert({
    where: { slug: 'vigenere-short-key' },
    update: {},
    create: {
      title: 'Vigenère Short Key',
      slug: 'vigenere-short-key',
      category: 'CLASSICAL',
      difficulty: 'MEDIUM',
      description: `# Vigenère Short Key

El cifrado de Vigenère usa una palabra clave que se repite para cifrar el mensaje. Es más seguro que César, pero vulnerable si la clave es corta.

## Tu Misión

Descifra este mensaje:

\`\`\`
${vigenereCiphertext}
\`\`\`

## Pistas
- La clave es corta (3-5 caracteres)
- Busca patrones repetidos en el texto cifrado
- El índice de coincidencia puede ayudarte a encontrar la longitud de la clave
- Usa análisis de frecuencia en cada posición de la clave

## Entrada Requerida
- **plaintext**: El texto descifrado completo`,
      hint: 'Busca repeticiones en el ciphertext. La distancia entre repeticiones puede revelar la longitud de la clave.',
      points: 150,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        expectedPlaintext: vigenerePlaintext,
        key: vigenereKey,
        ciphertext: vigenereCiphertext
      }),
    },
  })

  // Monoalphabetic Substitution
  const substitution = generateRandomSubstitution()
  const monoPlaintext = "THE MOST COMMON LETTER IN ENGLISH IS E FOLLOWED BY T AND A"
  const monoCiphertext = monoalphabeticSubstitution(monoPlaintext, substitution)

  await prisma.challenge.upsert({
    where: { slug: 'monoalphabetic-substitution' },
    update: {},
    create: {
      title: 'Monoalphabetic Substitution',
      slug: 'monoalphabetic-substitution',
      category: 'CLASSICAL',
      difficulty: 'MEDIUM',
      description: `# Monoalphabetic Substitution

En este cifrado, cada letra del alfabeto se reemplaza consistentemente por otra letra. La clave es la tabla de sustitución.

## Tu Misión

Descifra este mensaje usando análisis de frecuencia:

\`\`\`
${monoCiphertext}
\`\`\`

## Estrategia
1. **Análisis de frecuencia**: En inglés, E es la letra más común (~12%), seguida de T (~9%) y A (~8%)
2. **Patrones de palabras**: Busca palabras cortas comunes como "THE", "AND", "OF"
3. **Letras dobles**: Busca patrones como LL, SS, EE que son comunes en inglés

## Entrada Requerida
- **plaintext**: El texto descifrado

¡El mensaje contiene pistas sobre las frecuencias!`,
      hint: 'La letra más frecuente en el ciphertext probablemente representa E. ¿Qué otras pistas puedes encontrar?',
      points: 200,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        expectedKeywords: ['COMMON', 'LETTER', 'ENGLISH', 'FOLLOWED'],
        ciphertext: monoCiphertext,
        substitution
      }),
    },
  })

  // 3. XOR CHALLENGES

  // Single-byte XOR
  const xorPlaintext = "Secret message hidden with XOR!"
  const xorKey = 42
  const xorData = Buffer.from(xorPlaintext)
  const xorCiphertext = bytesToHex(Buffer.from(xorData.map(b => b ^ xorKey)))

  await prisma.challenge.upsert({
    where: { slug: 'single-byte-xor' },
    update: {},
    create: {
      title: 'Single-byte XOR',
      slug: 'single-byte-xor',
      category: 'XOR',
      difficulty: 'EASY',
      description: `# Single-byte XOR

Uno de los cifrados más simples pero efectivos. Todo el mensaje se XOR con una sola clave de 8 bits (0-255).

## Tu Misión

Descifra este mensaje en hexadecimal:

\`\`\`
${xorCiphertext}
\`\`\`

## Estrategia
1. Convierte el hex a bytes
2. Prueba todas las claves posibles (0-255)
3. Para cada resultado, verifica si parece texto en inglés
4. Usa frecuencia de letras para encontrar la mejor clave

## Entrada Requerida
- **key**: El valor de la clave XOR (número de 0-255)

El texto descifrado contendrá la información necesaria para la flag.`,
      hint: 'Hay solo 256 claves posibles. ¿Cuál produce el texto más legible en inglés?',
      points: 100,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        ciphertext: xorCiphertext,
        expectedKey: xorKey,
        plaintext: xorPlaintext
      }),
    },
  })

  // Repeating-key XOR  
  const repeatPlaintext = "This is a secret message encrypted with repeating key XOR"
  const repeatKey = "CTF"
  const repeatData = Buffer.from(repeatPlaintext)
  const repeatKeyBuffer = Buffer.from(repeatKey)
  const repeatCiphertext = bytesToHex(repeatingKeyXor(repeatData, repeatKeyBuffer))

  await prisma.challenge.upsert({
    where: { slug: 'repeating-key-xor' },
    update: {},
    create: {
      title: 'Repeating-key XOR',
      slug: 'repeating-key-xor',
      category: 'XOR',
      difficulty: 'MEDIUM',
      description: `# Repeating-key XOR

Versión más avanzada del XOR donde se usa una clave que se repite a lo largo del mensaje.

## Tu Misión

Descifra este mensaje:

\`\`\`
${repeatCiphertext}
\`\`\`

## Estrategia
1. **Encontrar longitud de clave**: Usa análisis de distancia de Hamming
2. **Dividir en bloques**: Separa el mensaje según la longitud de clave
3. **XOR simple**: Cada posición usa single-byte XOR
4. **Análisis de frecuencia**: Para cada posición de la clave

## Pistas
- La clave es corta (3-5 caracteres)
- Usa la distancia de Hamming para encontrar la longitud más probable
- El texto es en inglés

## Entrada Requerida
- **key**: La clave de repetición (string)`,
      hint: 'Calcula la distancia de Hamming entre bloques del mismo tamaño. La longitud correcta tendrá la menor distancia promedio.',
      points: 175,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        ciphertext: repeatCiphertext,
        expectedKey: repeatKey,
        plaintext: repeatPlaintext
      }),
    },
  })

  // 4. HASH CHALLENGES

  // MD5 Commons
  const md5Password = COMMON_PASSWORDS[15] // "monkey"
  const md5Hash = md5(md5Password)

  await prisma.challenge.upsert({
    where: { slug: 'md5-commons' },
    update: {},
    create: {
      title: 'MD5 Commons',
      slug: 'md5-commons',
      category: 'HASH',
      difficulty: 'EASY',
      description: `# MD5 Commons

MD5 es una función hash criptográfica que produce un valor de 128 bits. Aunque no es segura para contraseñas, sigue siendo útil para integridad de datos.

## Tu Misión

Encuentra la preimagen (contraseña original) de este hash MD5:

\`\`\`
${md5Hash}
\`\`\`

## Estrategia
Esta contraseña está en una lista de contraseñas comunes. Puedes:
1. Usar un diccionario de contraseñas comunes
2. Calcular MD5 de cada palabra hasta encontrar coincidencia
3. Las contraseñas comunes incluyen: password, 123456, admin, etc.

## Wordlist Sugerida
password, 123456, admin, letmein, welcome, monkey, qwerty, abc123, football, dragon...

## Entrada Requerida
- **password**: La contraseña original que genera este hash`,
      hint: 'Prueba con contraseñas muy comunes. Es una de las primeras 20 en cualquier lista.',
      points: 75,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        targetHash: md5Hash,
        algorithm: 'md5'
      }),
    },
  })

  // SHA1 Wordlist
  const sha1Password = COMMON_WORDS[25] // "old"
  const sha1Hash = sha1(sha1Password)

  await prisma.challenge.upsert({
    where: { slug: 'sha1-wordlist' },
    update: {},
    create: {
      title: 'SHA1 Wordlist',
      slug: 'sha1-wordlist',
      category: 'HASH',
      difficulty: 'MEDIUM',
      description: `# SHA1 Wordlist

SHA1 produce un hash de 160 bits y es más seguro que MD5, pero aún vulnerable a ataques de diccionario.

## Tu Misión

Encuentra la preimagen de este hash SHA1:

\`\`\`
${sha1Hash}
\`\`\`

## Estrategia
Esta vez la palabra está en un diccionario de palabras comunes en inglés. Es más difícil que el reto MD5.

## Wordlist Sugerida
Palabras comunes de 3-5 letras en inglés: the, and, for, are, but, not, you, can, had, her, was, one, our, out, day, get...

## Entrada Requerida  
- **password**: La palabra original que genera este hash

¡La paciencia es clave en el criptoanálisis!`,
      hint: 'Es una palabra común de 3 letras en inglés. Piensa en palabras básicas del vocabulario.',
      points: 100,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        targetHash: sha1Hash,
        algorithm: 'sha1'
      }),
    },
  })

  // 5. RSA CHALLENGES

  // Tiny RSA
  const rsaMessage = "hi"
  const rsaChallenge = createRSAChallenge(rsaMessage, 32) // Small key for educational purposes

  await prisma.challenge.upsert({
    where: { slug: 'tiny-rsa' },
    update: {},
    create: {
      title: 'Tiny RSA',
      slug: 'tiny-rsa',
      category: 'RSA',
      difficulty: 'MEDIUM',
      description: `# Tiny RSA

RSA con claves pequeñas es vulnerable a factorización. Este reto usa números primos pequeños para demostrar el concepto.

## Tu Misión

Factoriza n y descifra el mensaje:

**Clave Pública:**
- n = ${rsaChallenge.n.toString()}
- e = ${rsaChallenge.e.toString()}

**Mensaje Cifrado:**
- c = ${rsaChallenge.c.toString()}

## Estrategia
1. **Factorizar n**: Encuentra p y q tal que n = p × q
2. **Calcular φ(n)**: φ(n) = (p-1) × (q-1)  
3. **Encontrar d**: d ≡ e⁻¹ (mod φ(n))
4. **Descifrar**: m ≡ c^d (mod n)
5. **Convertir**: Convierte m de número a texto

## Entrada Requerida
- **message**: El mensaje descifrado (texto)

¡Los números pequeños se factorizan fácilmente!`,
      hint: 'n es pequeño, prueba división por números primos pequeños: 2, 3, 5, 7, 11, 13...',
      points: 200,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        n: rsaChallenge.n.toString(),
        e: rsaChallenge.e.toString(),
        c: rsaChallenge.c.toString(),
        p: rsaChallenge.p?.toString(),
        q: rsaChallenge.q?.toString(),
        expectedMessage: rsaMessage
      }),
    },
  })

  // Low e RSA
  const lowEMessage = "h"
  const lowE = 3n
  const lowN = 999999999n // Larger than message^e to avoid overflow
  const lowM = stringToNumber(lowEMessage)
  const lowC = lowM ** lowE // Direct calculation since we want m^e < n

  await prisma.challenge.upsert({
    where: { slug: 'low-e-rsa' },
    update: {},
    create: {
      title: 'Low e RSA Attack',
      slug: 'low-e-rsa',
      category: 'RSA',
      difficulty: 'HARD',
      description: `# Low e RSA Attack

Cuando el exponente e es pequeño y el mensaje m es tal que m^e < n, podemos atacar RSA directamente.

## Tu Misión

Aplica el ataque de exponente bajo:

**Parámetros:**
- n = ${lowN.toString()}
- e = ${lowE.toString()}  
- c = ${lowC.toString()}

## Teoría del Ataque
Si m^e < n, entonces:
- c = m^e (sin módulo, porque m^e < n)
- Por tanto: m = ∛c (raíz cúbica entera de c)

## Estrategia
1. Verifica que e = 3
2. Calcula la raíz cúbica entera de c
3. Convierte el resultado a texto

## Entrada Requerida
- **message**: El mensaje descifrado

¡Un exponente pequeño puede ser peligroso!`,
      hint: 'Si m^3 < n, entonces c = m^3 exactamente. Solo necesitas calcular ∛c.',
      points: 250,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        n: lowN.toString(),
        e: lowE.toString(),
        c: lowC.toString(),
        expectedMessage: lowEMessage
      }),
    },
  })

  // 6. AES CHALLENGES

  // AES CBC IV Reuse
  const plaintext1 = "This is message one with secret flag"
  const plaintext2 = "This is message two with other data"
  const ivReuseDemo = demonstrateIVReuse(plaintext1, plaintext2)

  await prisma.challenge.upsert({
    where: { slug: 'aes-cbc-iv-reuse' },
    update: {},
    create: {
      title: 'AES-CBC IV Reuse',
      slug: 'aes-cbc-iv-reuse',
      category: 'AES',
      difficulty: 'MEDIUM',
      description: `# AES-CBC IV Reuse

Reutilizar el IV (Initialization Vector) en AES-CBC es una vulnerabilidad grave que puede revelar información sobre los plaintexts.

## Tu Misión

Se interceptaron dos mensajes cifrados con AES-CBC usando **el mismo IV**:

**Mensaje 1:**
\`\`\`
${ivReuseDemo.ciphertext1}
\`\`\`

**Mensaje 2:**
\`\`\`
${ivReuseDemo.ciphertext2}
\`\`\`

**IV (reutilizado):**
\`\`\`
${ivReuseDemo.iv}
\`\`\`

## Teoría del Ataque
Cuando se reutiliza el IV:
- C1 ⊕ C2 = P1 ⊕ P2 (para el primer bloque)
- Si conoces parte de un mensaje, puedes deducir el otro

## Estrategia
1. XOR los dos ciphertexts
2. Busca patrones conocidos (ej: "This is message")
3. Usa la redundancia para extraer información

## Entrada Requerida
- **knownFragment**: Un fragmento que puedas extraer de uno de los mensajes

¡La reutilización de IV revela secretos!`,
      hint: 'Ambos mensajes empiezan con "This is message". Usa esta información para el XOR.',
      points: 175,
      validatorType: 'FUNCTION',
      metadata: JSON.stringify({
        ciphertext1: ivReuseDemo.ciphertext1,
        ciphertext2: ivReuseDemo.ciphertext2,
        iv: ivReuseDemo.iv,
        plaintext1,
        plaintext2,
        expectedFragment: "secret flag"
      }),
    },
  })

  // 7. EDUCATIONAL CHALLENGE
  await prisma.challenge.upsert({
    where: { slug: 'ransomware-awareness' },
    update: {},
    create: {
      title: 'Ransomware Awareness Demo',
      slug: 'ransomware-awareness',
      category: 'EDU',
      difficulty: 'EASY',
      description: `# Ransomware Awareness - Simulación Educativa

⚠️ **IMPORTANTE: ESTO ES SOLO UNA DEMOSTRACIÓN EDUCATIVA** ⚠️

## Objetivo Educativo

Entender cómo funciona el ransomware a alto nivel y por qué las copias de seguridad son críticas.

## Simulación Controlada

1. **Cifrado de Datos**: Simula cómo el ransomware cifra archivos
2. **Nota de Rescate**: Muestra el típico mensaje de los atacantes  
3. **Imposibilidad de Recuperación**: Demuestra por qué perder la clave es fatal
4. **Importancia del Backup**: La única defensa real

## Demo Interactiva

En esta página podrás:
- Cifrar texto de prueba con AES-256-GCM
- Ver la "nota de rescate" simulada
- Intentar descifrar sin la clave (imposible)
- Descifrar con la clave correcta

## Lecciones Importantes

- ✅ **Haz copias de seguridad regularmente**
- ✅ **Mantén software actualizado**  
- ✅ **Usa antivirus confiable**
- ✅ **No abras emails sospechosos**
- ❌ **Nunca pagues rescates**

## Entrada para Completar
- **lesson**: Escribe "understood" para confirmar que entiendes que esto es solo educativo

**RECORDATORIO**: Esto NO es malware real. Solo demuestra conceptos de seguridad.`,
      hint: 'Lee todo el contenido educativo y escribe "understood" para completar.',
      points: 25,
      validatorType: 'STATIC_FLAG',
      metadata: JSON.stringify({
        expectedFlag: 'understood',
        educationalContent: true
      }),
    },
  })

  console.log('✅ Retos creados')

  // Create some demo submissions for testing
  console.log('📊 Creando envíos de demostración...')

  // Alice solves some easy challenges
  await prisma.submission.create({
    data: {
      userId: alice.id,
      challengeId: (await prisma.challenge.findUnique({ where: { slug: 'rot13-warmup' } }))!.id,
      flag: rot13Flag,
      correct: true,
      scoreAwarded: 50,
    },
  })

  await prisma.submission.create({
    data: {
      userId: alice.id,
      challengeId: (await prisma.challenge.findUnique({ where: { slug: 'caesar-unknown-shift' } }))!.id,
      flag: caesarFlag,
      correct: true,
      scoreAwarded: 75,
    },
  })

  // Bob solves different challenges
  await prisma.submission.create({
    data: {
      userId: bob.id,
      challengeId: (await prisma.challenge.findUnique({ where: { slug: 'rot13-warmup' } }))!.id,
      flag: rot13Flag,
      correct: true,
      scoreAwarded: 50,
    },
  })

  await prisma.submission.create({
    data: {
      userId: bob.id,
      challengeId: (await prisma.challenge.findUnique({ where: { slug: 'base64-relay' } }))!.id,
      flag: 'flag{b64_master}',
      correct: true,
      scoreAwarded: 75,
    },
  })

  console.log('✅ Envíos de demo creados')

  console.log('🎉 Seed completado exitosamente!')
  console.log('')
  console.log('👥 Usuarios de desarrollo creados:')
  console.log('   - Cuenta de administrador para testing')
  console.log('   - Cuentas de estudiante de ejemplo')
  console.log('   ⚠️  Cambiar credenciales antes de producción')
  console.log('')
  console.log('🎯 Retos creados: 12+ retos en 7 categorías')
  console.log('   - ENCODING: ROT13, Base64 Relay')
  console.log('   - CLASSICAL: Caesar, Vigenère, Sustitución')
  console.log('   - XOR: Single-byte, Repeating-key')
  console.log('   - HASH: MD5, SHA1')
  console.log('   - RSA: Tiny RSA, Low-e Attack')
  console.log('   - AES: CBC IV Reuse')
  console.log('   - EDU: Ransomware Awareness')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

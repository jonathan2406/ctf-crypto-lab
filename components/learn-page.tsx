'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Code,
  BookOpen,
  Key,
  Lock,
  Shield,
  Zap,
  Brain,
  ExternalLink,
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'

const learningModules = [
  {
    id: 'encoding',
    title: 'Encoding & Transformaciones',
    icon: Code,
    color: 'category-encoding',
    description: 'Fundamentos de codificación y transformaciones de texto',
    topics: [
      'Base64: Codificación binaria a texto',
      'Hexadecimal: Representación de bytes',
      'URL Encoding: Caracteres especiales en URLs',
      'ROT13: Cifrado César con desplazamiento 13'
    ],
    content: `
# Encoding & Transformaciones

## Base64
Base64 es un esquema de codificación que convierte datos binarios en texto ASCII. Usa 64 caracteres: A-Z, a-z, 0-9, +, /.

**Ejemplo:**
- "Hello" → "SGVsbG8="

## Hexadecimal
Representa bytes como pares de dígitos hexadecimales (0-F).

**Ejemplo:**
- "Hello" → "48656c6c6f"

## ROT13
Cifrado César con desplazamiento fijo de 13 posiciones. Es su propio inverso.

**Ejemplo:**
- "Hello" → "Uryyb"
    `,
    challenges: ['rot13-warmup', 'base64-relay']
  },
  {
    id: 'classical',
    title: 'Criptografía Clásica',
    icon: BookOpen,
    color: 'category-classical',
    description: 'Cifrados históricos y técnicas de criptoanálisis',
    topics: [
      'Cifrado César: Desplazamiento alfabético',
      'Vigenère: Clave repetida con análisis de frecuencia',
      'Sustitución: Mapeo uno-a-uno de letras',
      'Análisis de frecuencia: Estadísticas del idioma'
    ],
    content: `
# Criptografía Clásica

## Cifrado César
Desplaza cada letra un número fijo de posiciones en el alfabeto.

**Criptoanálisis:**
- Solo 26 claves posibles
- Análisis de frecuencia de letras

## Vigenère
Usa una palabra clave que se repite para cifrar.

**Criptoanálisis:**
- Índice de coincidencia para longitud de clave
- Análisis de Kasiski (repeticiones)
- Frecuencia por posición de clave

## Frecuencia en Español
- E: ~12%, A: ~11%, O: ~9%, S: ~8%
    `,
    challenges: ['caesar-unknown-shift', 'vigenere-short-key', 'monoalphabetic-substitution']
  },
  {
    id: 'xor',
    title: 'Operaciones XOR',
    icon: Zap,
    color: 'category-xor',
    description: 'Cifrado XOR y técnicas de análisis',
    topics: [
      'XOR de un byte: Clave fija para todo el mensaje',
      'XOR repetido: Clave que se repite cíclicamente',
      'Distancia de Hamming: Medida de diferencia entre bits',
      'Análisis de frecuencia: Detectar texto en inglés'
    ],
    content: `
# Operaciones XOR

## Propiedades del XOR
- A ⊕ A = 0
- A ⊕ 0 = A  
- A ⊕ B = B ⊕ A
- (A ⊕ B) ⊕ B = A

## Single-byte XOR
Todo el mensaje se XOR con el mismo byte (0-255).

**Ataque:**
- Probar las 256 claves posibles
- Evaluar qué resultado parece texto inglés

## Repeating-key XOR
La clave se repite a lo largo del mensaje.

**Ataque:**
1. Encontrar longitud de clave (Hamming distance)
2. Dividir en bloques por posición de clave
3. Single-byte XOR en cada posición
    `,
    challenges: ['single-byte-xor', 'repeating-key-xor']
  },
  {
    id: 'hash',
    title: 'Funciones Hash',
    icon: Lock,
    color: 'category-hash',
    description: 'Hashes criptográficos y ataques de diccionario',
    topics: [
      'MD5: 128 bits, vulnerable a colisiones',
      'SHA1: 160 bits, más seguro que MD5',
      'Rainbow Tables: Precomputación de hashes',
      'Ataques de diccionario: Contraseñas comunes'
    ],
    content: `
# Funciones Hash

## Propiedades
- **Determinista:** El mismo input produce el mismo hash
- **Unidireccional:** Difícil calcular input desde hash
- **Resistente a colisiones:** Difícil encontrar dos inputs con mismo hash

## MD5
- 128 bits de salida
- Vulnerable a ataques de colisión
- Común en CTFs por su velocidad

## SHA1  
- 160 bits de salida
- Más seguro que MD5
- Aún vulnerable a ataques avanzados

## Ataques
- **Fuerza bruta:** Probar todas las combinaciones
- **Diccionario:** Probar contraseñas comunes
- **Rainbow tables:** Hashes precomputados
    `,
    challenges: ['md5-commons', 'sha1-wordlist']
  },
  {
    id: 'rsa',
    title: 'Criptografía RSA',
    icon: Key,
    color: 'category-rsa',
    description: 'RSA y vulnerabilidades de implementación',
    topics: [
      'Claves públicas y privadas',
      'Factorización de enteros',
      'Exponente bajo: e=3 con mensajes pequeños',
      'Primos pequeños: Factorización trivial'
    ],
    content: `
# RSA (Rivest-Shamir-Adleman)

## Fundamentos
1. Elegir primos p, q
2. n = p × q
3. φ(n) = (p-1) × (q-1)
4. Elegir e coprimo con φ(n)
5. d = e⁻¹ mod φ(n)

**Clave pública:** (n, e)
**Clave privada:** (n, d)

## Vulnerabilidades Comunes

### Primos Pequeños
Si p y q son pequeños, n se factoriza fácilmente.

### Exponente Bajo (e=3)
Si m³ < n, entonces c = m³ (sin módulo).
**Ataque:** m = ∛c

### Módulo Común
Mismo n con diferentes e puede ser vulnerable.
    `,
    challenges: ['tiny-rsa', 'low-e-rsa']
  },
  {
    id: 'aes',
    title: 'AES y Cifrado Simétrico',
    icon: Shield,
    color: 'category-aes',
    description: 'AES y vulnerabilidades de implementación',
    topics: [
      'AES-CBC: Cipher Block Chaining',
      'AES-GCM: Galois/Counter Mode',
      'IV Reutilización: Vulnerabilidad en CBC',
      'Vectores de inicialización: Importancia de la aleatoriedad'
    ],
    content: `
# AES (Advanced Encryption Standard)

## Modos de Operación

### CBC (Cipher Block Chaining)
- Cada bloque se XOR con el anterior antes del cifrado
- Primer bloque usa IV (Initialization Vector)
- **Vulnerabilidad:** Reutilizar IV revela patrones

### GCM (Galois/Counter Mode)
- Modo de contador con autenticación
- Más seguro que CBC
- Detecta modificaciones

## Vulnerabilidad IV Reuse en CBC

Si se reutiliza el mismo IV:
C₁ ⊕ C₂ = P₁ ⊕ P₂

**Ataque:**
1. XOR los dos ciphertexts
2. Usar conocimiento parcial de uno para deducir el otro
    `,
    challenges: ['aes-cbc-iv-reuse']
  },
  {
    id: 'ransomware',
    title: 'Ransomware Awareness',
    icon: Brain,
    color: 'category-edu',
    description: 'Educación sobre ransomware y prevención',
    topics: [
      'Cómo funciona el ransomware (educativo)',
      'Fases de un ataque (sin detalles operativos)',
      'Importancia de las copias de seguridad',
      'Medidas de prevención y protección'
    ],
    content: `
# Ransomware Awareness

⚠️ **CONTENIDO ESTRICTAMENTE EDUCATIVO** ⚠️

## ¿Qué es el Ransomware?
Software malicioso que cifra archivos de la víctima y exige pago por la clave de descifrado.

## Fases Generales (Simplificadas)
1. **Infección:** Entrada al sistema
2. **Escalado:** Búsqueda de archivos importantes  
3. **Cifrado:** Encriptación con clave aleatoria
4. **Extorsión:** Nota de rescate

## Prevención
- ✅ **Copias de seguridad regulares y aisladas**
- ✅ **Software actualizado y antivirus**
- ✅ **Educación del usuario**
- ✅ **Segmentación de red**
- ❌ **Nunca pagar rescates**

## Nota Importante
Este módulo es puramente educativo. No proporciona herramientas ni técnicas reales de ransomware.
    `,
    challenges: ['ransomware-awareness']
  }
]

export function LearnPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">
            📚 Material de Aprendizaje
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Conceptos fundamentales de criptografía para complementar la práctica. 
            Cada módulo cubre la teoría necesaria para resolver los retos relacionados.
          </p>
        </div>

        {/* Learning Modules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {learningModules.map((module) => {
            const Icon = module.icon
            
            return (
              <Card key={module.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${module.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{module.title}</CardTitle>
                      <CardDescription>{module.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Topics */}
                  <div>
                    <h4 className="font-medium mb-2">Temas Cubiertos:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {module.topics.map((topic, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Related Challenges */}
                  <div>
                    <h4 className="font-medium mb-2">Retos Relacionados:</h4>
                    <div className="flex flex-wrap gap-2">
                      {module.challenges.map((challengeSlug) => (
                        <Badge key={challengeSlug} variant="outline" className="text-xs">
                          {challengeSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" className="flex-1" asChild>
                      <Link href={`/learn/${module.id}`}>
                        <BookOpen className="mr-2 h-4 w-4" />
                        Leer Teoría
                      </Link>
                    </Button>
                    <Button variant="outline" className="flex-1" asChild>
                      <Link href="/challenges">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Practicar
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              Recursos Adicionales
            </CardTitle>
            <CardDescription>
              Enlaces externos para profundizar en criptografía
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">Documentación Oficial:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• NIST Cryptographic Standards</li>
                  <li>• RFC 3174 (SHA-1)</li>
                  <li>• RFC 3447 (RSA PKCS #1)</li>
                  <li>• FIPS 197 (AES)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Libros Recomendados:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• "Applied Cryptography" - Bruce Schneier</li>
                  <li>• "Introduction to Modern Cryptography" - Katz & Lindell</li>
                  <li>• "Cryptography Engineering" - Ferguson, Schneier, Kohno</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <Card className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <Shield className="h-5 w-5" />
              <p className="font-medium">Uso Ético</p>
            </div>
            <p className="mt-2 text-sm text-orange-700 dark:text-orange-300">
              Todo el conocimiento aquí compartido debe usarse únicamente para fines educativos, 
              investigación de seguridad autorizada, y competencias CTF legítimas. El uso 
              indebido de técnicas criptográficas puede violar leyes y causar daños.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

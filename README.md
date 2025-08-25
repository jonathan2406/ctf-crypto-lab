# CTF Crypto Lab 🔐

**Plataforma educativa para prácticas de criptografía en CTF universitario**

Una aplicación web moderna construida con Next.js 14 que permite a estudiantes aprender y practicar técnicas de criptografía a través de retos interactivos y autoevaluados.

## 🌟 Características Principales

- **12+ Retos Categorizados**: Desde encoding básico hasta RSA y AES avanzado
- **Validación Automática**: Sistema inteligente que valida soluciones y proporciona feedback
- **Ranking Competitivo**: Sistema de puntuación y tabla de clasificación
- **Teoría Concisa**: Material educativo breve y enfocado
- **UI Moderna**: Interfaz limpia con dark mode y responsive design
- **Autenticación Segura**: Sistema de roles (admin/student) con NextAuth

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS
- **UI Components**: shadcn/ui, Radix UI, Lucide React
- **Backend**: Next.js API Routes, Prisma ORM
- **Base de Datos**: SQLite (archivo local)
- **Autenticación**: NextAuth.js con provider de credenciales
- **Testing**: Vitest con JSDoc
- **Deployment**: Docker + docker-compose

## 📂 Estructura del Proyecto

```
ctf-crypto-lab/
├── app/                    # App Router (Next.js 14)
│   ├── (auth)/            # Páginas de autenticación
│   ├── api/               # API routes
│   ├── globals.css        # Estilos globales
│   └── layout.tsx         # Layout principal
├── components/            # Componentes React
│   ├── ui/               # Componentes UI base
│   └── ...               # Componentes específicos
├── lib/                   # Utilidades y configuración
│   ├── crypto/           # Utilidades criptográficas
│   ├── validators/       # Validadores de retos
│   ├── auth.ts           # Configuración NextAuth
│   ├── prisma.ts         # Cliente Prisma
│   └── utils.ts          # Utilidades generales
├── prisma/               # Esquema y seeds de BD
├── test/                 # Tests con Vitest
├── types/                # Definiciones TypeScript
└── public/               # Archivos estáticos
```

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18.0.0 o superior
- npm o yarn
- Git

### Instalación Local

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd ctf-crypto-lab
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env.local
   ```
   
   Edita `.env.local`:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="tu-clave-secreta-muy-larga-y-segura"
   NEXTAUTH_URL="http://localhost:3000"
   NODE_ENV="development"
   ```

4. **Configurar base de datos**
   ```bash
   # Crear y aplicar esquema
   npm run db:push
   
   # Poblar con datos iniciales
   npm run db:seed
   ```

5. **Iniciar aplicación**
   ```bash
   npm run dev
   ```

6. **Acceder a la aplicación**
   - Abrir http://localhost:3000
   - Ver base de datos: `npm run db:studio`

### Instalación con Docker

1. **Usar Docker Compose (Recomendado)**
   ```bash
   docker-compose up -d
   ```

2. **O construir manualmente**
   ```bash
   docker build -t ctf-crypto-lab .
   docker run -p 3000:3000 ctf-crypto-lab
   ```

## 👥 Acceso de Administración

La aplicación incluye una cuenta de administrador para gestión del sistema. Los detalles de acceso se encuentran en el archivo de configuración del servidor.

## 🎯 Categorías de Retos

### 1. **Encoding** (2 retos)
- **ROT13 Warmup** (Easy - 50pts): Introducción a cifrados de sustitución
- **Base64 Relay** (Easy - 75pts): Decodificación multicapa (Base64/Hex/URL)

### 2. **Classical Ciphers** (3 retos)
- **Caesar Unknown Shift** (Easy - 75pts): Brute force de cifrado César
- **Vigenère Short Key** (Medium - 150pts): Criptoanálisis con análisis de frecuencia
- **Monoalphabetic Substitution** (Medium - 200pts): Sustitución usando estadísticas

### 3. **XOR** (2 retos)
- **Single-byte XOR** (Easy - 100pts): XOR con clave de un byte
- **Repeating-key XOR** (Medium - 175pts): XOR con clave repetida y análisis Hamming

### 4. **Hash & Rainbow Tables** (2 retos)
- **MD5 Commons** (Easy - 75pts): Lookup de hashes MD5 comunes
- **SHA1 Wordlist** (Medium - 100pts): Ataque de diccionario contra SHA1

### 5. **RSA** (2 retos)
- **Tiny RSA** (Medium - 200pts): Factorización de números pequeños
- **Low e RSA Attack** (Hard - 250pts): Ataque cuando e=3 y m^e < n

### 6. **AES** (1 reto)
- **AES-CBC IV Reuse** (Medium - 175pts): Demostración de vulnerabilidad por reutilización de IV

### 7. **Educativo** (1 reto)
- **Ransomware Awareness** (Easy - 25pts): Simulación educativa de ransomware

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Servidor de desarrollo
npm run build           # Construir para producción
npm run start           # Servidor de producción
npm run lint            # Ejecutar ESLint
npm run format          # Formatear código con Prettier
npm run type-check      # Verificar tipos TypeScript

# Base de datos
npm run db:push         # Aplicar esquema a BD
npm run db:seed         # Poblar con datos iniciales
npm run db:studio       # Abrir Prisma Studio
npm run db:reset        # Resetear BD y repoblar

# Testing
npm run test            # Ejecutar tests
npm run test:ui         # Tests con interfaz visual
```

## 🏗️ Arquitectura

### Validación de Retos

El sistema soporta dos tipos de validación:

1. **STATIC_FLAG**: Comparación directa de flags
   ```typescript
   {
     "validatorType": "STATIC_FLAG",
     "metadata": {
       "expectedFlag": "flag{ejemplo}"
     }
   }
   ```

2. **FUNCTION**: Validación personalizada por función
   ```typescript
   {
     "validatorType": "FUNCTION", 
     "metadata": {
       "ciphertext": "...",
       "expectedKey": "..."
     }
   }
   ```

### Seguridad

- ✅ Sanitización de inputs
- ✅ Rate limiting en envíos (10s cooldown)
- ✅ Logs sin información sensible
- ✅ Metadata sin flags/soluciones en respuestas
- ✅ Validación server-side de todas las soluciones

### Base de Datos

**Modelos principales:**
- `User`: Usuarios con roles (ADMIN/STUDENT)
- `Challenge`: Retos con metadata JSON
- `Submission`: Envíos con puntuación y validación
- Vistas agregadas para scoreboards

## 🎨 Características de UI

- **Dark Mode**: Tema oscuro por defecto con toggle
- **Responsive**: Optimizado para móvil, tablet y desktop
- **Accesibilidad**: Componentes con soporte ARIA
- **Iconografía**: Lucide React para iconos consistentes
- **Animaciones**: Transiciones suaves con Tailwind

## 🧪 Testing

Tests unitarios para utilidades criptográficas críticas:

```bash
# Ejecutar todos los tests
npm run test

# Tests específicos
npm run test encoding
npm run test xor
npm run test hash
npm run test rsa
```

## 🔒 Seguridad

Este proyecto sigue estrictos estándares de seguridad:

- ✅ **Validación server-side** de todas las soluciones
- ✅ **Rate limiting** para prevenir spam
- ✅ **Logs seguros** sin información sensible
- ✅ **Sanitización** de todos los inputs
- ✅ **No exposición** de flags en el cliente

## 🔐 Módulo Educativo: Ransomware Awareness

**⚠️ IMPORTANTE: NO ES MALWARE REAL**

El módulo educativo incluye una simulación controlada que:

- ✅ **Demuestra** cómo funciona el cifrado de ransomware
- ✅ **Educa** sobre la importancia de backups
- ✅ **Simula** notas de rescate sin amenazas reales
- ❌ **NO cifra** archivos del sistema
- ❌ **NO incluye** técnicas de evasión o persistencia
- ❌ **NO proporciona** herramientas de ataque reales

## 📊 Panel de Administración

Los administradores pueden:

- 📝 **CRUD de Retos**: Crear, editar y eliminar retos
- 📊 **Analytics**: Ver estadísticas de envíos y rendimiento
- 🌱 **Seed Rápido**: Restablecer datos de demostración
- 👥 **Gestión de Usuarios**: Ver progreso de estudiantes

## 🚀 Deployment

### Producción con Docker

1. **Configurar variables de entorno de producción**
2. **Construir imagen**:
   ```bash
   docker build -t ctf-crypto-lab:latest .
   ```
3. **Desplegar con compose**:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Consideraciones de Producción

- 🔐 Usar secretos seguros para `NEXTAUTH_SECRET`
- 🗄️ Considerar PostgreSQL para mayor concurrencia
- 🔒 Configurar HTTPS con reverse proxy
- 📊 Implementar monitoring y logging
- 🔄 Configurar backups automáticos de BD
- 👤 Crear cuenta de administrador personalizada
- 🔑 Cambiar credenciales predeterminadas

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Este proyecto prospera gracias a la comunidad educativa.

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'feat: agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

### 📖 Guías de Contribución

- Lee [CONTRIBUTING.md](CONTRIBUTING.md) para guidelines detalladas
- Revisa [SECURITY.md](SECURITY.md) para consideraciones de seguridad
- Usa las plantillas de issues para reportar bugs o sugerir features
- Consulta [AUTHORS.md](AUTHORS.md) para ver contribuidores

### 🎯 Agregar Nuevos Retos

1. **Planificar el reto** con objetivo educativo claro
2. **Crear validador** en `lib/validators/challenge-validators.ts`
3. **Agregar al seed** en `prisma/seed.ts`
4. **Escribir tests** para el validador
5. **Documentar** material teórico si es necesario

Ver [template de nuevo reto](.github/ISSUE_TEMPLATE/new_challenge.md) para más detalles.

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## ⚠️ Disclaimer

Esta aplicación es **ESTRICTAMENTE EDUCATIVA**. Todas las técnicas mostradas deben usarse únicamente para:

- 🎓 **Aprendizaje académico**
- 🏆 **Competencias CTF autorizadas**
- 🔒 **Testing de seguridad con permiso explícito**

El uso indebido de estas técnicas puede violar leyes locales e internacionales. Los desarrolladores no se responsabilizan por el mal uso de la información contenida en esta aplicación.

## 📞 Soporte

- 📧 **Issues**: Usar GitHub Issues para reportar bugs
- 💬 **Discusiones**: GitHub Discussions para preguntas
- 📖 **Docs**: Este README y comentarios en código
- 🎯 **CTF**: Únicamente para fines educativos

---

---

## 🏆 Comunidad y Soporte

- **📖 Documentación**: Revisa el README y guías de contribución
- **🐛 Issues**: Reporta bugs usando las plantillas de GitHub
- **💡 Ideas**: Propón nuevos retos y mejoras
- **🔒 Seguridad**: Reporta vulnerabilidades de forma responsable

## 🎖️ Reconocimientos

- **Contribuidores**: Ver [AUTHORS.md](AUTHORS.md)
- **Inspiración**: Comunidad CTF y educativa de ciberseguridad
- **Herramientas**: Next.js, Prisma, TailwindCSS y el ecosistema open source

---

**Desarrollado con ❤️ para la comunidad educativa de ciberseguridad**

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38B2AC)](https://tailwindcss.com/)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Educational](https://img.shields.io/badge/Purpose-Educational-orange.svg)](SECURITY.md)

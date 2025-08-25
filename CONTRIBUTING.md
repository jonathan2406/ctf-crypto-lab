# Contribuyendo a CTF Crypto Lab

¡Gracias por tu interés en contribuir a CTF Crypto Lab! Este proyecto es una plataforma educativa para aprender criptografía de forma práctica.

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [¿Cómo puedo contribuir?](#cómo-puedo-contribuir)
- [Reportar Bugs](#reportar-bugs)
- [Sugerir Mejoras](#sugerir-mejoras)
- [Agregar Nuevos Retos](#agregar-nuevos-retos)
- [Desarrollo Local](#desarrollo-local)
- [Pull Requests](#pull-requests)

## 🤝 Código de Conducta

Este proyecto sigue un código de conducta que esperamos que todos los participantes respeten:

- Usar un lenguaje acogedor e inclusivo
- Respetar diferentes puntos de vista y experiencias
- Aceptar críticas constructivas de manera elegante
- Enfocarse en lo que es mejor para la comunidad educativa
- Mostrar empatía hacia otros miembros de la comunidad

## 🚀 ¿Cómo puedo contribuir?

### Reportar Bugs

Los bugs se rastrean como [GitHub Issues](../../issues). Cuando reportes un bug:

- **Usa un título claro y descriptivo**
- **Describe los pasos exactos para reproducir el problema**
- **Describe el comportamiento que observaste y el que esperabas**
- **Incluye capturas de pantalla si es relevante**
- **Menciona tu entorno** (OS, versión de Node, navegador, etc.)

### Sugerir Mejoras

Las sugerencias de mejoras también se rastrean como [GitHub Issues](../../issues):

- **Usa un título claro y descriptivo**
- **Proporciona una descripción detallada de la mejora sugerida**
- **Explica por qué esta mejora sería útil**
- **Lista algunos otros proyectos donde esta mejora existe, si aplica**

### Agregar Nuevos Retos

¡Siempre estamos buscando nuevos retos educativos! Para agregar un reto:

1. **Planifica el reto:**
   - Define la categoría (ENCODING, CLASSICAL, XOR, HASH, RSA, AES, EDU)
   - Establece la dificultad (EASY, MEDIUM, HARD)
   - Asigna puntos apropiados (25-250)

2. **Implementa el validador:**
   - Agrega la función de validación en `lib/validators/challenge-validators.ts`
   - Asegúrate de que sea segura y no exponga soluciones

3. **Agrega al seed:**
   - Incluye el reto en `prisma/seed.ts`
   - Proporciona descripción clara y educativa
   - Incluye pistas útiles sin dar la respuesta

4. **Crea tests:**
   - Agrega tests para las utilidades criptográficas en `test/`
   - Verifica que la validación funcione correctamente

5. **Actualiza documentación:**
   - Agrega el reto al README si corresponde
   - Incluye material teórico en `/learn` si es necesario

## 💻 Desarrollo Local

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Git

### Configuración

1. **Fork el repositorio**
2. **Clona tu fork:**
   ```bash
   git clone https://github.com/jonathan2406/ctf-crypto-lab.git
   cd ctf-crypto-lab
   ```

3. **Instala dependencias:**
   ```bash
   npm install
   ```

4. **Configura el entorno:**
   ```bash
   cp .env.example .env.local
   # Edita .env.local con tus configuraciones
   ```

5. **Configura la base de datos:**
   ```bash
   npm run db:push
   npm run db:seed
   ```

6. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

### Scripts Útiles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run test` - Ejecutar tests
- `npm run lint` - Linter
- `npm run format` - Formatear código
- `npm run db:reset` - Resetear base de datos

## 📬 Pull Requests

1. **Crea una rama para tu feature:**
   ```bash
   git checkout -b feature/mi-nuevo-reto
   ```

2. **Realiza tus cambios:**
   - Sigue las convenciones de código del proyecto
   - Agrega tests para nueva funcionalidad
   - Actualiza documentación si es necesario

3. **Commits:**
   - Usa mensajes de commit descriptivos
   - Sigue la convención: `tipo: descripción`
   - Ejemplos: `feat: agregar reto de criptografía RSA`, `fix: corregir validación XOR`

4. **Push y PR:**
   ```bash
   git push origin feature/mi-nuevo-reto
   ```
   - Abre un Pull Request en GitHub
   - Completa la plantilla de PR
   - Vincula issues relacionados

## 🔒 Consideraciones de Seguridad

### ⚠️ IMPORTANTE: Uso Educativo

- **Este proyecto es estrictamente educativo**
- **No incluyas técnicas maliciosas reales**
- **Las simulaciones deben ser claramente etiquetadas**
- **No proporciones herramientas de ataque reales**

### 🛡️ Mejores Prácticas

- **Validación del lado del servidor:** Nunca confíes en el cliente
- **No expongas flags:** Las soluciones deben calcularse en el servidor
- **Sanitización:** Siempre limpia inputs del usuario
- **Rate limiting:** Implementa límites en APIs sensibles
- **Logs seguros:** No registres información sensible

## 📚 Estructura del Proyecto

```
ctf-crypto-lab/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Páginas de autenticación
│   ├── api/               # API routes
│   └── ...
├── components/            # Componentes React
├── lib/                   # Utilidades y lógica
│   ├── crypto/           # Utilidades criptográficas
│   └── validators/       # Validadores de retos
├── prisma/               # Esquema y seeds de BD
├── test/                 # Tests
└── types/                # Tipos TypeScript
```

## ❓ ¿Preguntas?

Si tienes preguntas sobre cómo contribuir:

1. Revisa la [documentación](../../README.md)
2. Busca en [issues existentes](../../issues)
3. Abre un [nuevo issue](../../issues/new) con la etiqueta "question"

## 🙏 Reconocimientos

- Todos los contribuidores aparecen en [AUTHORS.md](AUTHORS.md)
- Las contribuciones significativas se reconocen en releases
- Agradecemos especialmente las contribuciones educativas

---

**¡Gracias por ayudar a hacer de CTF Crypto Lab una mejor herramienta educativa!** 🎓🔐

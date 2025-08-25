'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Shield, 
  Code, 
  Key, 
  Lock, 
  Users, 
  Trophy,
  BookOpen,
  Zap,
  Target,
  Brain,
  ChevronRight
} from 'lucide-react'

export function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-24 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-center mb-8">
              <Shield className="h-24 w-24 text-primary" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              CTF Crypto Lab
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Plataforma educativa para prácticas de criptografía en CTF universitario. 
              Aprende, practica y domina las técnicas fundamentales de criptografía.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8">
                <Link href="/register">
                  Comenzar Ahora
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Aprende Criptografía de Forma Práctica
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Desde algoritmos clásicos hasta técnicas modernas. Cada reto está diseñado 
              para reforzar conceptos fundamentales con aplicación práctica.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Code className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Retos Interactivos</CardTitle>
                <CardDescription>
                  Más de 12 desafíos categorizados por dificultad y tema, desde encoding 
                  básico hasta RSA y AES avanzado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Target className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Validación Automática</CardTitle>
                <CardDescription>
                  Sistema inteligente de validación que verifica tus soluciones y 
                  proporciona retroalimentación inmediata.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Trophy className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Ranking Competitivo</CardTitle>
                <CardDescription>
                  Compite con otros estudiantes, gana puntos por cada reto resuelto 
                  y escala en el ranking global.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <BookOpen className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Teoría Concisa</CardTitle>
                <CardDescription>
                  Material teórico breve y enfocado que complementa la práctica 
                  sin abrumar con información excesiva.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Brain className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Progreso Personalizado</CardTitle>
                <CardDescription>
                  Rastrea tu progreso por categorías, visualiza tus logros y 
                  identifica áreas de mejora.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Zap className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Feedback Inmediato</CardTitle>
                <CardDescription>
                  Recibe pistas inteligentes cuando te atascas y explpicaciones 
                  detalladas cuando resuelves un reto.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Categorías de Retos
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explora diferentes áreas de la criptografía, desde lo más básico 
              hasta técnicas avanzadas utilizadas en CTFs profesionales.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <Code className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold mb-2">Encoding</h3>
              <p className="text-sm text-muted-foreground">
                Base64, Hex, URL encoding y transformaciones ROT
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold mb-2">Clásicos</h3>
              <p className="text-sm text-muted-foreground">
                César, Vigenère y cifrados de sustitución
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                <Zap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="font-semibold mb-2">XOR</h3>
              <p className="text-sm text-muted-foreground">
                Single-byte y repeating-key XOR
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-red-100 dark:bg-red-900 flex items-center justify-center">
                <Lock className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="font-semibold mb-2">Hash</h3>
              <p className="text-sm text-muted-foreground">
                MD5, SHA1 y técnicas de rainbow tables
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <Key className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold mb-2">RSA</h3>
              <p className="text-sm text-muted-foreground">
                Factorización y ataques de exponente bajo
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
                <Shield className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <h3 className="font-semibold mb-2">AES</h3>
              <p className="text-sm text-muted-foreground">
                CBC, GCM y vulnerabilidades de implementación
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                <Brain className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </div>
              <h3 className="font-semibold mb-2">Educativo</h3>
              <p className="text-sm text-muted-foreground">
                Awareness de seguridad y mejores prácticas
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-primary/10 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Y más...</h3>
              <p className="text-sm text-muted-foreground">
                Nuevos retos añadidos regularmente
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-primary/5">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              ¿Listo para el Desafío?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Únete a cientos de estudiantes que ya están mejorando sus habilidades 
              en criptografía. Comienza con retos básicos y avanza hacia técnicas avanzadas.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8">
                <Link href="/register">
                  Crear Cuenta Gratis
                  <Users className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link href="/learn">
                  Ver Material Teórico
                  <BookOpen className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Warning Section */}
      <section className="py-12 px-4 bg-muted">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-2 text-orange-600 dark:text-orange-400 mb-4">
              <Shield className="h-5 w-5" />
              <span className="font-medium">Aviso Importante</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Esta plataforma es estrictamente educativa. Todas las técnicas mostradas deben 
              usarse únicamente para aprendizaje y en entornos autorizados. El uso indebido 
              de técnicas criptográficas puede violar leyes y políticas de seguridad.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

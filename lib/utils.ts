import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatPoints(points: number): string {
  return `${points} pts`
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty.toLowerCase()) {
    case 'easy':
      return 'bg-green-500'
    case 'medium':
      return 'bg-yellow-500'
    case 'hard':
      return 'bg-red-500'
    default:
      return 'bg-gray-500'
  }
}

export function getCategoryColor(category: string): string {
  switch (category.toLowerCase()) {
    case 'encoding':
      return 'category-encoding'
    case 'classical':
      return 'category-classical'
    case 'xor':
      return 'category-xor'
    case 'hash':
      return 'category-hash'
    case 'rsa':
      return 'category-rsa'
    case 'aes':
      return 'category-aes'
    case 'edu':
      return 'category-edu'
    default:
      return 'bg-gray-100 dark:bg-gray-900'
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '')
}

export function isValidFlag(flag: string): boolean {
  return /^flag\{.*\}$/.test(flag)
}

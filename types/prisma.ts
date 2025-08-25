// Types to replace Prisma enums for SQLite compatibility

export type Role = 'ADMIN' | 'STUDENT'

export type Category = 
  | 'ENCODING'
  | 'CLASSICAL' 
  | 'XOR'
  | 'HASH'
  | 'RSA'
  | 'AES'
  | 'EDU'

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

export type ValidatorType = 'STATIC_FLAG' | 'FUNCTION'

// Utility functions for validation
export const ROLES: Role[] = ['ADMIN', 'STUDENT']
export const CATEGORIES: Category[] = ['ENCODING', 'CLASSICAL', 'XOR', 'HASH', 'RSA', 'AES', 'EDU']
export const DIFFICULTIES: Difficulty[] = ['EASY', 'MEDIUM', 'HARD']
export const VALIDATOR_TYPES: ValidatorType[] = ['STATIC_FLAG', 'FUNCTION']

export const isValidRole = (role: string): role is Role => ROLES.includes(role as Role)
export const isValidCategory = (category: string): category is Category => CATEGORIES.includes(category as Category)
export const isValidDifficulty = (difficulty: string): difficulty is Difficulty => DIFFICULTIES.includes(difficulty as Difficulty)
export const isValidValidatorType = (type: string): type is ValidatorType => VALIDATOR_TYPES.includes(type as ValidatorType)

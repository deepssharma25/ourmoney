import type { Category } from './types'

// Starter categories with keyword hints for auto-categorization. Colors are
// drawn from the DLS accent family so the whole app reads as one system.
export const defaultCategories: Category[] = [
  { id: 'cat-groceries', name: 'Groceries', color: '#78c0b2', keywords: ['dmart', 'bigbasket', 'blinkit', 'zepto', 'grocery', 'supermarket'] },
  { id: 'cat-dining', name: 'Dining', color: '#e0b478', keywords: ['swiggy', 'zomato', 'restaurant', 'cafe', 'coffee', 'starbucks'] },
  { id: 'cat-transport', name: 'Transport', color: '#d0a6c9', keywords: ['uber', 'ola', 'metro', 'fuel', 'petrol', 'rapido'] },
  { id: 'cat-utilities', name: 'Utilities', color: '#8fb4d8', keywords: ['airtel', 'jio', 'electricity', 'water', 'gas', 'broadband'] },
  { id: 'cat-shopping', name: 'Shopping', color: '#d98f9f', keywords: ['amazon', 'flipkart', 'myntra', 'ajio', 'mall'] },
  { id: 'cat-health', name: 'Health', color: '#9fd0a6', keywords: ['pharmacy', 'apollo', 'hospital', 'medical', 'gym'] },
  { id: 'cat-entertainment', name: 'Entertainment', color: '#c9a6d0', keywords: ['netflix', 'spotify', 'movie', 'bookmyshow', 'prime'] },
  { id: 'cat-rent', name: 'Rent & Home', color: '#d8b478', keywords: ['rent', 'maintenance', 'society'] },
  { id: 'cat-income', name: 'Income', color: '#78c0b2', keywords: ['salary', 'credit', 'interest', 'refund'] },
  { id: 'cat-other', name: 'Other', color: '#b3a7bd', keywords: [] },
]

export function suggestCategory(note: string, categories: Category[]): string | null {
  const text = note.toLowerCase()
  for (const cat of categories) {
    if (cat.keywords.some((k) => text.includes(k))) return cat.id
  }
  return null
}

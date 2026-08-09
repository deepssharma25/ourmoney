import { useSyncExternalStore } from 'react'

// Tiny global UI store for transient overlay state (add sheet, menu sheet).
let addOpen = false
let menuOpen = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function openAdd() {
  addOpen = true
  menuOpen = false
  emit()
}
export function closeAdd() {
  addOpen = false
  emit()
}
export function useAddOpen() {
  return useSyncExternalStore(subscribe, () => addOpen)
}

export function toggleMenu() {
  menuOpen = !menuOpen
  emit()
}
export function closeMenu() {
  menuOpen = false
  emit()
}
export function useMenuOpen() {
  return useSyncExternalStore(subscribe, () => menuOpen)
}

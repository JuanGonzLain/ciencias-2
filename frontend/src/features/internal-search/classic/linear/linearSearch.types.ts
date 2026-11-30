// Define los estados, entradas y pasos de la búsqueda lineal.
export type LinearSearchStatus = 'ready' | 'checking' | 'found' | 'not-found'
export interface LinearSearchStep { currentIndex: number | null; visitedIndices: number[]; status: LinearSearchStatus; message: string }
export interface LinearSearchInput { values: number[]; target: number }

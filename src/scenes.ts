import type { Co } from './co'
import type { MoodName } from './light'
import type { Place } from './stage'
import { office } from './s0'
import { roof } from './s1'
import { planet } from './s2'
import { house } from './s3'
import { choir } from './s4'
import { square } from './s5'
import { mouth } from './s6'
import { finale } from './s7'
export interface Scene { at: [number, number, number]; mood: MoodName; /** once, while loading */ build: (p: Place) => void; /** everything back to its first position */ set: (p: Place) => void; /** direct = opened from the list, not flown to */ play: (p: Place, direct: boolean) => Co }
export const SCENES: Scene[] = [office, roof, planet, house, choir, square, mouth, finale]

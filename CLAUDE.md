# CLAUDE.md - Toody Project Guide

> Build a deterministic, daily, state-driven life-activity game where real-world time is the input, human behavior is the signal, and memory—not reward—is the output.

## Project Overview

**Toody (你的土地)** is a 2.5D human-enrichment game that maps real-world time, location, and user-reported actions into a slow, state-driven "life activity system." It is inspired by games like Stardew Valley but designed for mobile-first, real-world hybrid gameplay.

### What Toody IS
- A daily, deterministic life-activity companion
- A memory/chronicle system that records user actions
- A Huangli (Chinese almanac) based recommendation engine
- A gentle, non-punitive experience

### What Toody is NOT
- A productivity app
- A pure simulation game
- A random/gacha system
- A real-time game
- A social/competitive platform

---

## Core Design Constraints (NEVER VIOLATE)

These are **hard rules** that must never be broken:

| Constraint | Description |
|------------|-------------|
| **No RNG for fortune** | All daily recommendations derive deterministically from Huangli/calendar structure |
| **No failure state** | No "game over", no plant death due to inactivity |
| **No streaks/login punishment** | Users are never punished for not using the app |
| **Daily reveal once per day** | Same date → same result → cached |
| **Inaction is valid** | System records memory, not rewards |
| **No progression currency** | No XP, no currency, no loot |

---

## System Architecture

```
[ Input Layer ]
  ├── Date / Timezone
  ├── Location (lat/lon, optional)
  ├── Weather (optional, online)
  └── User-reported actions

[ Deterministic Rule Engine ]
  ├── Lunar calendar calculation (offline)
  ├── Solar terms (24节气)
  ├── Huangli-based action rules
  └── Activity-specific mapping

[ Game State Layer ]
  ├── DailyFortune
  ├── Activity States (Gardening, Foraging, Fishing, etc.)
  ├── Object States (Plants, Resources)
  └── Chronicle (memory log)

[ Presentation Layer ]
  ├── Mascot announcement
  ├── Dashboard
  ├── Planning UI
  └── Tracking UI
```

---

## Data Models

### DailyFortune
```typescript
interface DailyFortune {
  date: string;              // YYYY-MM-DD (local)
  lunarDate: string;
  solarTerm?: string;
  fortuneTier: "GREAT" | "GOOD" | "NEUTRAL" | "AVOID";
  recommendedActions: ActionType[];
  tabooActions: ActionType[];
  commentaryId: string;
  flags?: SpecialDayFlag[];
}
```

### ActionType (Fixed Enum)
```typescript
enum ActionType {
  SOW,
  SEEDLING,
  TRANSPLANT,
  WATER,
  FERTILIZE,
  LOOSEN_SOIL,
  WEED,
  PRUNE,
  TRAIN,
  MULCH,
  PEST_CHECK,
  HARVEST,
  ORGANIZE
}
```

### Plant System
```typescript
interface PlantDefinition {
  id: string;
  name: string;
  hardinessZones: number[];
  sunRequirement: "FULL" | "PARTIAL" | "SHADE";
  spacing: number;
  sowMethod: "DIRECT" | "TRANSPLANT";
  containerAllowed: boolean;
  companionGood: string[];
  companionAvoid: string[];
}

interface PlantingInstance {
  id: string;
  plantId: string;
  gardenAreaId: string;
  stage: PlantStage;
  progress: number;     // monotonic, never negative
}

enum PlantStage {
  SEED,
  SPROUT,
  SEEDLING,
  VEGETATIVE,
  FLOWERING,
  FRUITING,
  WITHERED,
  FINISHED
}
```

### Garden Area
```typescript
interface GardenArea {
  id: string;
  geometry: Geometry;
  area: number;
  perimeter: number;
  sunExposure: "FULL" | "PARTIAL" | "SHADE";
}
```

### Chronicle Entry
```typescript
interface ChronicleEntry {
  date: string;
  activityType: string;
  actionsTaken: ActionType[];
  fortuneTier: string;
  summaryTextId: string;
}
```

### Activity Interface
```typescript
interface Activity {
  getTodaySuggestions(fortune: DailyFortune, env: Environment): ActionType[];
  logAction(action: ActionType, targetId?: string): void;
  updateStates(): void;
}
```

---

## Daily Game Loop

```
On first app open of the day:
  1. Generate DailyFortune (deterministic from date + timezone)
  2. Cache DailyFortune by YYYY-MM-DD + timezone
  3. Present "Morning Announcement" via mascot

Throughout the day:
  4. User logs 0..n actions
  5. Update object states (soft progression)
  6. Append Chronicle entry

Next day:
  7. Repeat from step 1
```

---

## Key Implementation Rules

### Fortune Engine
- Input: Gregorian date, Lunar date, Solar term, earthworkLevel (LIGHT | HEAVY)
- Output: Fortune tier, weighted action suggestions
- Implementation: Rule-table driven (JSON or DSL), versionable (e.g., `huangli_rules_v1.json`)
- **No hard-coded randomness**

### Plant State Rules
- Stage changes are **user-confirmed only**
- System **never auto-kills** a plant
- Inaction slows progress but **never reverses it**
- Progress is monotonic (never negative)

### Chronicle Rules
- Entry auto-created daily
- Empty entries are allowed
- **Never auto-filled retroactively**

### Mascot (Frog)
- Presentation layer only (no game logic)
- Animation triggers once per day
- Subsequent opens show cached card, no reroll

---

## Future Activity Modules

Planned modules that must use the same `Activity` interface:
- Foraging
- Shore Foraging (Tide-based)
- Fishing

**Architecture requirement:** New activities must be addable without refactoring core loop.

---

## Technical Requirements

### Storage
- Local-first storage (SQLite / Realm / CoreData)
- No accounts, no cloud sync (v1)
- App must be fully usable offline

### Stability
- Deterministic output for same date
- System stable for 30+ days of continuous state
- User can do nothing for a week without breaking state

---

## Explicit Non-Goals (DO NOT IMPLEMENT)

These features are **explicitly forbidden**:

- Random gacha rolls
- Currency systems
- XP / leveling systems
- Timers / countdown pressure
- Competitive mechanics
- Social mechanics
- Push-notification driven retention
- Any form of punishment for inactivity

---

## Development Conventions

### Code Style
- TypeScript for type safety
- Prefer pure functions for deterministic logic
- Separate presentation from business logic
- All calendar/fortune logic must be testable with fixed dates

### Testing
- Fortune engine must have deterministic tests
- Same input date must always produce same output
- Test offline functionality

### File Organization (Recommended)
```
src/
├── core/
│   ├── fortune/        # DailyFortune generation
│   ├── calendar/       # Lunar calendar, solar terms
│   └── chronicle/      # Memory/logging system
├── activities/
│   ├── gardening/      # v1 primary activity
│   ├── foraging/       # Future
│   └── fishing/        # Future
├── models/             # Data types and interfaces
├── storage/            # Persistence layer
└── presentation/       # UI components
```

### Commit Messages
- Use conventional commits format
- Prefix with feature area: `feat(fortune):`, `fix(gardening):`, etc.

---

## Quick Reference

### User Settings
- `earthworkLevel`: LIGHT | HEAVY (affects Huangli recommendations)

### Sun Exposure Types
- FULL | PARTIAL | SHADE

### Fortune Tiers
- GREAT | GOOD | NEUTRAL | AVOID

### Plant Stages (in order)
1. SEED
2. SPROUT
3. SEEDLING
4. VEGETATIVE
5. FLOWERING
6. FRUITING
7. WITHERED
8. FINISHED

---

## License

MIT License - Copyright (c) 2026 zwu622

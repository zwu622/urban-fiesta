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

## Quick Start

```bash
# Install dependencies
npm install

# Run database migrations
npm run db:migrate

# Run CLI demo
npm run demo -- --date 2026-01-31 --timezone America/Los_Angeles

# Verify determinism (same date = same result)
npm run demo -- --date 2026-01-31 --verify

# Run tests
npm test
```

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

## Project Structure

```
src/
├── activities/              # Activity modules
│   ├── gardening/           # v1 primary activity
│   │   └── index.ts         # GardeningActivity implementation
│   └── index.ts             # Activity registry
├── cli/
│   └── demo.ts              # CLI demo application
├── core/
│   ├── calendar/            # Lunar calendar & solar terms
│   │   ├── types.ts         # Provider interfaces
│   │   ├── stub-provider.ts # Stub implementation (replace for prod)
│   │   └── index.ts
│   ├── chronicle/           # Memory/logging system
│   │   └── index.ts         # ChronicleService
│   └── fortune/             # Fortune engine
│       ├── engine.ts        # FortuneEngine (deterministic)
│       ├── engine.test.ts   # Determinism tests
│       └── index.ts
├── models/
│   ├── types.ts             # All domain types
│   ├── validators.ts        # Zod runtime validators
│   └── index.ts
├── rules/
│   └── huangli_rules_v1.json # Rule table for fortune engine
├── storage/
│   ├── db.ts                # SQLite helper (better-sqlite3)
│   ├── migrate.ts           # Migration runner
│   ├── migrations/
│   │   ├── v1.ts            # Initial schema
│   │   └── index.ts
│   └── repositories/
│       ├── fortune-repository.ts
│       ├── chronicle-repository.ts
│       ├── action-log-repository.ts
│       └── settings-repository.ts
└── index.ts                 # Main exports
```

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
  ├── DailyFortune (cached by date+tz+settings)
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

## Database Schema (SQLite)

### Tables

| Table | Purpose | Primary Key |
|-------|---------|-------------|
| `daily_fortunes` | Cached fortune results | (date, timezone, settings_hash) |
| `chronicle_entries` | Daily memory log | date |
| `action_logs` | Individual action records | id (autoincrement) |
| `user_settings` | User preferences | id = 1 (single row) |
| `schema_version` | Migration tracking | version |

### Cache Key
Fortune results are cached by: `date + timezone + settingsHash`

The `settingsHash` is a deterministic hash of user settings that affect fortune generation (currently: `earthworkLevel` and `locale`).

---

## Key Modules

### FortuneEngine (`src/core/fortune/engine.ts`)

Deterministic rule engine for generating DailyFortune.

```typescript
const engine = getFortuneEngine();
const result = engine.getDailyFortune({
  gregorianDate: '2026-01-31',
  timezone: 'America/Los_Angeles',
  settings: userSettings,
});

// result.fortune: DailyFortune
// result.fromCache: boolean
// result.cacheKey: FortuneCacheKey
```

**How it works:**
1. Check cache for existing fortune (same date+tz+settings)
2. If cached, return immediately
3. If not, get calendar info (lunar date, solar term)
4. Find matching rules from `huangli_rules_v1.json`
5. Calculate fortune tier from rule modifiers
6. Calculate action weights and select top recommended/taboo
7. Cache result and return

### Calendar Provider (`src/core/calendar/`)

Interface for lunar calendar and solar term calculations.

**Current:** Stub provider with simplified calculations (NOT astronomically accurate)

**To replace with real implementation:**
1. Install `lunar-javascript` or similar package
2. Create new provider implementing `CalendarProvider` interface
3. Update `getCalendarProvider()` in `index.ts`

### Chronicle Service (`src/core/chronicle/`)

Records what users did each day. NOT a reward system.

```typescript
const service = getChronicleService();

// Log actions
service.logActions(date, [ActionType.WATER, ActionType.WEED], 'gardening', fortuneTier);

// Get entry
const entry = service.getEntry(date);
```

### Activity Interface (`src/models/types.ts`)

All activity modules must implement:

```typescript
interface Activity {
  readonly id: string;
  readonly name: string;
  getTodaySuggestions(fortune: DailyFortune, env: Environment): ActionType[];
  logAction(action: ActionType, targetId?: string, notes?: string): void;
  updateStates(): void;
}
```

---

## Rule Table Format (`src/rules/huangli_rules_v1.json`)

```json
{
  "version": "1.0.0",
  "rules": [
    {
      "id": "spring_planting",
      "conditions": {
        "solarTerms": ["LiChun", "YuShui"],
        "lunarMonths": [1, 2],
        "lunarDays": [1, 2, 3],
        "earthworkLevel": "HEAVY"
      },
      "fortuneModifier": 1,
      "recommendedWeights": [
        { "action": "SOW", "weight": 30 }
      ],
      "tabooWeights": [
        { "action": "HARVEST", "weight": 10 }
      ]
    }
  ],
  "baseWeights": [...],
  "commentaries": {
    "GREAT_spring": "春回大地...",
    ...
  }
}
```

**Fortune Tier Calculation:**
- Sum all matching rule `fortuneModifier` values
- Map: ≥2 → GREAT, ≥1 → GOOD, ≥-1 → NEUTRAL, <-1 → AVOID

**Action Selection:**
- Sum weights from base + matching rules
- Sort by weight DESC, then action name ASC (stable tiebreak)
- Take top N actions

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
const ActionType = {
  SOW, SEEDLING, TRANSPLANT, WATER, FERTILIZE,
  LOOSEN_SOIL, WEED, PRUNE, TRAIN, MULCH,
  PEST_CHECK, HARVEST, ORGANIZE
} as const;
```

### UserSettings
```typescript
interface UserSettings {
  timezone: string;           // IANA timezone
  units: 'metric' | 'imperial';
  earthworkLevel: 'LIGHT' | 'HEAVY';
  locale: string;
}
```

---

## Development

### Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript |
| `npm run demo` | Run CLI demo |
| `npm run test` | Run tests |
| `npm run db:migrate` | Run database migrations |

### Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Specific test
npx vitest run src/core/fortune/engine.test.ts
```

### Adding a New Activity

1. Create `src/activities/myactivity/index.ts`
2. Implement `Activity` interface
3. Register in `src/activities/index.ts`:
   ```typescript
   activityRegistry.set('myactivity', getMyActivity);
   ```

### Replacing Calendar Stub

1. Install real library: `npm install lunar-javascript`
2. Create `src/core/calendar/real-provider.ts`
3. Implement `CalendarProvider` interface
4. Update `getCalendarProvider()` in `src/core/calendar/index.ts`

---

## Key Implementation Rules

### Fortune Engine
- Input: Gregorian date, Lunar date, Solar term, earthworkLevel
- Output: Fortune tier, weighted action suggestions
- **No hard-coded randomness**
- Rule table driven, versionable

### Plant State Rules
- Stage changes are **user-confirmed only**
- System **never auto-kills** a plant
- Inaction slows progress but **never reverses it**
- Progress is monotonic (never negative)

### Chronicle Rules
- Entry auto-created daily
- Empty entries are allowed
- **Never auto-filled retroactively**

---

## Explicit Non-Goals (DO NOT IMPLEMENT)

- Random gacha rolls
- Currency systems
- XP / leveling systems
- Timers / countdown pressure
- Competitive mechanics
- Social mechanics
- Push-notification driven retention
- Any form of punishment for inactivity

---

## Future Activity Modules

Planned modules (must use `Activity` interface):
- Foraging
- Shore Foraging (Tide-based)
- Fishing

**Architecture requirement:** New activities must be addable without refactoring core loop.

---

## UI Design System

The UI follows an **RPG-inspired, pixel-art aesthetic** blending classic game visuals with Chinese almanac traditions.

### Design Principles
- **Warm & Cozy** - Parchment textures, wood frames, earthy tones
- **Pixel Perfect** - Crisp pixel borders, 8-bit inspired icons
- **Bilingual** - Chinese primary with English subtitles
- **Non-Punitive** - No aggressive colors, no pressure indicators

### Color Palette
| Color | Hex | Usage |
|-------|-----|-------|
| Primary (Green) | `#4c9a4c` | Buttons, growth states |
| Wood | `#5d4037` | Borders, frames |
| Parchment | `#f4e4bc` | Backgrounds |
| Ink Red | `#b91c1c` | 吉 (Lucky) stamps |
| Ink Blue | `#1d4ed8` | 平 (Neutral) stamps |

### Key Screens
1. **Daily Opening (晨间播报)** - Morning fortune reveal with mascot
2. **Garden Planning (土地规划)** - Area setup with GPS/presets
3. **Seed Selection (种子库)** - Seed catalog with rarity cards
4. **Garden Layout (种植布局)** - Isometric tile planting
5. **Growth Tracking (生长记录)** - Plant progress with stages
6. **Calendar Chronicle (园艺日志)** - Monthly calendar with stamps
7. **Overview Dashboard (今日概览)** - Quest-style task list

### UI Resources
- Full design documentation: `docs/UI_DESIGN_SYSTEM.md`
- HTML mockups: `docs/ui-mockups/*.html`

### Fonts
```css
font-pixel: "VT323", "Press Start 2P", monospace;
font-display: "ZCOOL KuaiLe", cursive;
font-body: "Noto Sans SC", sans-serif;
```

---

## Quick Reference

### Fortune Tiers
- `GREAT` (大吉) - modifier sum ≥ 2
- `GOOD` (吉) - modifier sum ≥ 1
- `NEUTRAL` (平) - modifier sum ≥ -1
- `AVOID` (不宜) - modifier sum < -1

### Solar Terms (24节气)
Spring: LiChun, YuShui, JingZhe, ChunFen, QingMing, GuYu
Summer: LiXia, XiaoMan, MangZhong, XiaZhi, XiaoShu, DaShu
Autumn: LiQiu, ChuShu, BaiLu, QiuFen, HanLu, ShuangJiang
Winter: LiDong, XiaoXue, DaXue, DongZhi, XiaoHan, DaHan

### Action Names (Chinese)
| Action | Chinese |
|--------|---------|
| SOW | 播种 |
| SEEDLING | 育苗 |
| TRANSPLANT | 移栽 |
| WATER | 浇水 |
| FERTILIZE | 施肥 |
| LOOSEN_SOIL | 松土 |
| WEED | 除草 |
| PRUNE | 修剪 |
| TRAIN | 引蔓 |
| MULCH | 覆盖 |
| PEST_CHECK | 检查虫害 |
| HARVEST | 收获 |
| ORGANIZE | 整理 |

---

## License

MIT License - Copyright (c) 2026 zwu622

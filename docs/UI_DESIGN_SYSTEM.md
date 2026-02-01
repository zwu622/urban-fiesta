# Toody UI Design System

> RPG-inspired, pixel-art aesthetic for a cozy gardening experience

## Design Philosophy

Toody's visual design blends **pixel-art nostalgia** with **Chinese almanac aesthetics**, creating a warm, handcrafted feel reminiscent of classic RPGs like Stardew Valley while honoring the Huangli (黄历) tradition.

### Core Principles
1. **Warm & Cozy** - Parchment textures, wood frames, earthy tones
2. **Pixel Perfect** - Crisp pixel borders, 8-bit inspired icons
3. **Bilingual** - Chinese primary with English subtitles
4. **Non-Punitive** - No aggressive colors, no pressure indicators

---

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| `primary` | `#4c9a4c` | Buttons, success states, growth |
| `accent` | `#b88b4a` / `#f2d388` | Gold highlights, warnings |
| `wood` | `#5d4037` | Frames, borders, text |
| `wood-dark` | `#3d251e` | Deep borders, headers |
| `wood-light` | `#8b5e3c` | Light wood panels |

### Background Colors
| Name | Hex | Usage |
|------|-----|-------|
| `parchment` | `#f4e4bc` / `#f4e9cd` | Main backgrounds |
| `parchment-dark` | `#e8d5a7` / `#dcc79b` | Secondary surfaces |
| `background-dark` | `#2c1e1a` | App shell, dark mode |

### Fortune Colors (Ink Style)
| Fortune | Color | Hex |
|---------|-------|-----|
| 吉 (Lucky) | `ink-red` | `#b91c1c` |
| 平 (Neutral) | `ink-blue` | `#1d4ed8` |
| 忌 (Avoid) | `ink-dark` | `#1e293b` |

---

## Typography

### Font Stack
```css
/* Pixel/Display - Headers, UI Labels */
font-pixel: "VT323", "Press Start 2P", "DotGothic16", monospace;

/* Chinese Display - Large titles */
font-display: "ZCOOL KuaiLe", "Noto Sans SC", cursive;

/* Body - Reading text */
font-body: "Noto Sans SC", "Plus Jakarta Sans", sans-serif;
```

### Text Hierarchy
| Element | Font | Size | Weight |
|---------|------|------|--------|
| Screen Title | pixel | 24-32px | bold |
| Section Header | pixel | 20-24px | bold |
| Card Title | display | 18-20px | bold |
| Body Text | body | 14-16px | normal |
| Label | pixel | 10-12px | bold, uppercase |
| Micro Text | pixel | 8-10px | normal |

---

## Component Patterns

### Pixel Border
The signature border style using SVG border-image:

```css
.pixel-border {
  border: 4px solid #5d4037;
  box-shadow:
    -4px 0 0 0 #5d4037,
    4px 0 0 0 #5d4037,
    0 -4px 0 0 #5d4037,
    0 4px 0 0 #5d4037;
  margin: 4px;
}
```

### Pixel Corners (Clip Path)
```css
.pixel-corners {
  clip-path: polygon(
    0 4px, 4px 4px, 4px 0,
    calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px,
    100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px),
    calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px)
  );
}
```

### 3D Pixel Button
```css
.pixel-btn-3d {
  position: relative;
  box-shadow:
    inset -4px -4px 0 0 rgba(0,0,0,0.3),
    inset 4px 4px 0 0 rgba(255,255,255,0.3),
    0 4px 0 0 #1a2e1a;
}
.pixel-btn-3d:active {
  transform: translateY(4px);
  box-shadow:
    inset -2px -2px 0 0 rgba(0,0,0,0.3),
    inset 2px 2px 0 0 rgba(255,255,255,0.3);
}
```

### Wood Panel
```css
.wooden-panel {
  background: #8d6e63;
  border: 4px solid #3e2723;
  box-shadow:
    inset -4px -4px 0px #5d4037,
    inset 4px 4px 0px #a1887f;
}
```

### Parchment Texture
```css
.parchment-texture {
  background-color: #f4e4bc;
  background-image: url("https://www.transparenttextures.com/patterns/natural-paper.png");
  box-shadow: inset 0 0 40px rgba(139, 94, 52, 0.15);
}
```

---

## Screen Templates

### 1. Daily Opening (晨间播报)
**Purpose:** Morning fortune reveal with mascot

**Layout:**
```
┌─────────────────────────┐
│  ▤  DAILY OPENING       │  ← Wood header
├─────────────────────────┤
│     🐸 Mascot Art       │
│   ──────────────────    │
│     2024年3月20日       │  ← Date display
│    LUNAR: 二月十一      │
├─────────────────────────┤
│  ☀️ WEATHER REPORT      │  ← Weather card
│    暖阳初升 · 宜远眺    │
├─────────────────────────┤
│  📖 ALMANAC             │
│  ┌─────┐ ┌─────┐        │
│  │宜:播种│ │忌:重剪│    │  ← 宜/忌 cards
│  └─────┘ └─────┘        │
├─────────────────────────┤
│  "今日土气偏稳，轻动可" │  ← Commentary
│     — TOODY THE FROG    │
├─────────────────────────┤
│  [  🌱 进入今天  ]      │  ← CTA button
└─────────────────────────┘
```

### 2. Garden Planning (土地规划)
**Purpose:** Define garden area with shapes or GPS

**Key Elements:**
- Blueprint grid background
- Isometric preview
- Preset shape selector (square/rectangle/circle)
- Walk-around mapping button

### 3. Seed Selection (种子库)
**Purpose:** Browse and collect seeds

**Card Rarity System:**
| Rarity | Border Color | Badge Color |
|--------|--------------|-------------|
| COMMON | `#6b7280` | Gray |
| RARE | `#3b82f6` | Blue |
| EPIC | `#a855f7` | Purple |
| LEGENDARY | `#f59e0b` | Gold |

### 4. Garden Layout (种植布局)
**Purpose:** Place plants on isometric grid

**Features:**
- Isometric tile view with 60° rotation
- Companion planting glow effects
- Drag-and-drop from seed palette
- Zoom/undo controls

### 5. Growth Tracking (生长记录)
**Purpose:** Monitor individual plant progress

**Progress Stages:**
```
种子 → 发芽 → 生长期 → 结果 → 枯萎
(Seed) (Sprout) (Growth) (Fruit) (Wither)
```

**Visual Elements:**
- Vine-style progress bar
- RPG dialogue bubble for Toody's advice
- Health percentage display

### 6. Calendar Chronicle (园艺日志)
**Purpose:** Monthly calendar with fortune stamps

**Fortune Stamps:**
- Ink-style 吉/平/忌 stamps with rotation
- Activity icons on days with logged actions
- Wood-frame calendar container

### 7. Overview Dashboard (今日概览)
**Purpose:** Daily quest-style task overview

**Quest Card Pattern:**
```
┌────────────────────────────┐
│ [ACTIVE]                   │
│  给番茄浇水                │
│  "口渴的植物正在期待..."   │
│  [ 💧 完成浇灌 (+5 XP) ]   │
└────────────────────────────┘
```

---

## Navigation

### Bottom Tab Bar
```
┌─────────────────────────────────┐
│  🏠    🌱    📖    ⚙️          │
│ HOME  SEEDS  DIARY  SETTINGS   │
└─────────────────────────────────┘
```

**Active State:** Elevated with parchment background
**Inactive State:** White/parchment at 40-60% opacity

---

## Icons

Using **Material Symbols Outlined** with settings:
```css
font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
```

### Key Icons
| Icon | Material Symbol | Usage |
|------|-----------------|-------|
| Water | `water_drop` | Watering action |
| Plant | `potted_plant` | Seedling/plant |
| Sun | `wb_sunny` | Full sun requirement |
| Calendar | `calendar_today` | Date/schedule |
| Book | `auto_stories` | Almanac/diary |
| Garden | `yard` | Enter garden |
| Camera | `photo_camera` | Log photo |

---

## Animations

### Button Press
```css
.pixel-button:active {
  transform: translateY(4px);
  box-shadow: none;
}
```

### Companion Glow (Flicker)
```css
@keyframes flicker {
  0%   { opacity: 0.4; transform: scale(1); }
  50%  { opacity: 0.8; transform: scale(1.05); }
  100% { opacity: 0.4; transform: scale(1); }
}
animation: flicker 0.8s steps(2) infinite;
```

---

## Responsive Guidelines

- **Max Width:** 430px (mobile-first)
- **Safe Areas:** Account for notch and home indicator
- **Touch Targets:** Minimum 44x44px
- **Scrolling:** Momentum scroll with hidden scrollbars

---

## Do's and Don'ts

### Do ✅
- Use warm, earthy colors
- Apply pixel borders consistently
- Include bilingual labels (中文 + English)
- Make fortune stamps look hand-inked
- Use mascot for gentle guidance

### Don't ❌
- Use aggressive red for errors
- Add countdown timers
- Show "streak" indicators
- Use harsh shadows
- Create visual pressure/urgency

---

## File References

Mockup HTML files are available in:
```
docs/ui-mockups/
├── 01-daily-opening.html      # 晨间播报
├── 02-garden-planning.html    # 土地规划
├── 03-seed-selection.html     # 种子库
├── 04-garden-layout.html      # 种植布局
├── 05-growth-tracking.html    # 生长记录
├── 06-calendar-chronicle.html # 园艺日志
└── 07-overview-dashboard.html # 今日概览
```

Open these files in a browser to preview the UI designs.

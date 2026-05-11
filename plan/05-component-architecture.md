# Component Architecture — Atomic Design

## Design System Colors (from original CSS)

```typescript
// Translated to Tailwind CSS custom tokens in tailwind.config.ts
const colors = {
  bg:           "#0f0f1a",   // → bg-background
  surface:      "#1a1a2e",   // → bg-surface
  surfaceLight: "#25253e",   // → bg-surface-light
  text:         "#e0e0e0",   // → text-foreground
  textMuted:    "#8888a0",   // → text-muted
  primary:      "#6c5ce7",   // → text-primary / bg-primary
  primaryDark:  "#5a4bd1",   // → bg-primary-dark
  correct:      "#00b894",   // → text-correct / border-correct
  wrong:        "#d63031",   // → text-wrong / border-wrong
};
```

---

## Atoms

Atoms are the smallest building blocks. They have **no business logic**, **no data fetching**, and no awareness of the quiz domain.

### Button

```typescript
// Variants
type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "correct" | "wrong"
type ButtonSize    = "sm" | "md" | "lg"

interface ButtonProps {
  variant?:  ButtonVariant   // default: "primary"
  size?:     ButtonSize      // default: "md"
  fullWidth?: boolean
  loading?:  boolean         // shows spinner, disables
  disabled?: boolean
  children:  React.ReactNode
  onClick?:  () => void
  type?:     "button" | "submit" | "reset"
}
```

Visual examples:
- `primary` → purple filled (`bg-primary hover:bg-primary-dark`)
- `outline` → transparent with `border-surface-light hover:border-primary`
- `correct` → green border + tinted background (used for correct answers)
- `wrong` → red border + tinted background (used for wrong answers)

---

### Typography

Namespace component with three sub-components:

```typescript
// Typography.Heading
interface HeadingProps {
  as?: "h1" | "h2" | "h3" | "h4"
  size?: "xl" | "lg" | "md" | "sm"   // maps to font-size + weight
  color?: "default" | "primary" | "muted"
  children: React.ReactNode
}

// Typography.Text
interface TextProps {
  size?: "lg" | "md" | "sm" | "xs"
  color?: "default" | "primary" | "muted"
  weight?: "normal" | "medium" | "semibold" | "bold"
  children: React.ReactNode
}

// Typography.Label
interface LabelProps {
  size?: "md" | "sm" | "xs"
  htmlFor?: string
  required?: boolean
  children: React.ReactNode
}

// Usage:
<Typography.Heading as="h1" size="xl" color="primary">Quiz App</Typography.Heading>
<Typography.Text size="sm" color="muted">Question 1 of 5</Typography.Text>
<Typography.Label size="sm" htmlFor="name-input">Your Name</Typography.Label>
```

---

### Badge

```typescript
type BadgeVariant = "default" | "primary" | "success" | "error" | "warning" | "outline"
type BadgeSize    = "sm" | "md"

interface BadgeProps {
  variant?: BadgeVariant
  size?:    BadgeSize
  children: React.ReactNode
}
```

Use cases: category tag ("JavaScript"), difficulty tag ("Easy"), rank number.

---

### Card

```typescript
interface CardProps {
  variant?: "default" | "elevated"  // elevated has subtle box-shadow
  padding?:  "sm" | "md" | "lg"
  children:  React.ReactNode
  className?: string
}
```

Dark background (`bg-surface`), `rounded-xl`. The `elevated` variant adds a faint ring + shadow for the result screen.

---

### ProgressBar

```typescript
interface ProgressBarProps {
  value:   number   // 0-100
  max?:    number   // default 100
  color?:  "primary" | "correct" | "wrong"
  animated?: boolean
  height?:   "sm" | "md"  // default "sm" (8px)
}
```

Internally uses CSS `width` transition (matches original 0.4s ease).

---

### Spinner

```typescript
interface SpinnerProps {
  size?: "sm" | "md" | "lg"
  color?: "primary" | "white" | "muted"
}
```

---

### Icon

Thin wrapper around Lucide icons (or Heroicons):

```typescript
interface IconProps {
  name: "check" | "x" | "trophy" | "refresh" | "arrow-right" | "star"
  size?: number    // default 20
  className?: string
}
```

---

## Molecules

Built from atoms. May have **local UI state** (hover, focus, open/closed) but no server data.

### QuizOption

The answer button — the most important molecule. Combines `Button` with state-driven variants.

```typescript
type OptionState = "idle" | "selected" | "correct" | "wrong" | "disabled"

interface QuizOptionProps {
  text:    string
  state:   OptionState
  index:   number    // 0-3, shown as A/B/C/D prefix
  onClick: () => void
}
```

Renders as an `outline` Button in `idle`, switches to `correct` or `wrong` after answer revealed.  
Letter prefix (A, B, C, D) is a `Badge` inside the button.

---

### InputField

```typescript
interface InputFieldProps {
  label:       string
  name:        string
  type?:       "text" | "email" | "password"
  placeholder?: string
  error?:      string     // renders ErrorBadge below input
  value:       string
  onChange:    (v: string) => void
  required?:   boolean
  disabled?:   boolean
}
```

Used on the optional name-entry screen before a quiz starts.

---

### ScoreBadge

Displays the final score with a color-coded ring:

```typescript
interface ScoreBadgeProps {
  score:    number   // 0-100
  size?:    "md" | "lg"
}
```

Green ring for ≥80, yellow for ≥50, red for <50.  
Internally: circular SVG stroke or Tailwind `ring-*` classes.

---

### ErrorBadge

```typescript
interface ErrorBadgeProps {
  message: string
  visible?: boolean
}
```

Red badge with an `x` icon. Used by `InputField` and for API error states.

---

### LeaderboardRow

```typescript
interface LeaderboardRowProps {
  rank:       number
  playerName: string
  score:      number
  completedAt: string
}
```

Rank 1-3 get a trophy icon color (gold/silver/bronze).

---

## Organisms

Organisms are **domain-aware** sections. They receive props from the parent View or fetch data via hooks.

### QuizHeader

```typescript
interface QuizHeaderProps {
  title:           string         // "Quiz App"
  currentQuestion: number        // 1-based
  totalQuestions:  number
  progress:        number        // 0-100
}
```

Renders: `Typography.Heading` + `ProgressBar` + `Typography.Text` counter.

---

### QuestionCard

```typescript
interface QuestionCardProps {
  question:       string
  answers:        Array<{ id: string; text: string }>
  selectedId:     string | null
  correctId:      string | null   // null until answered
  onSelect:       (answerId: string) => void
  isLoading?:     boolean
}
```

Renders inside a `Card`, maps answers to `QuizOption` molecules.  
Applies `disabled` state to all options once one is selected.  
Fade-in animation on question change (Framer Motion `AnimatePresence`).

---

### ResultScreen

```typescript
interface ResultScreenProps {
  score:          number
  correctCount:   number
  totalQuestions: number
  label:          "Excellent!" | "Good effort!" | "Keep practicing!"
  onRestart:      () => void
}
```

Renders: `Card` (elevated) > `ScoreBadge` + `Typography` + `Button` (Play Again).

---

### LeaderboardTable

```typescript
interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  isLoading: boolean
}
```

Maps entries to `LeaderboardRow` molecules inside a styled container.

---

### Navbar

```typescript
interface NavbarProps {
  currentPath: string
}
```

Links: Home | Quiz | Leaderboard. Active link highlighted with `text-primary`.

---

## Pages (Views)

Page-level components imported by the clean `app/page.tsx` files.

### HomeView

```
Navbar
Card (centered, max-w-lg)
  Typography.Heading "Quiz App"
  Typography.Text description
  Badge row (category, difficulty, question count)
  InputField (optional player name)
  Button "Start Quiz" → navigates to /quiz?session=<id>
```

### QuizView

```
Navbar
QuizHeader (progress)
QuestionCard (current question)
  [ResultScreen after last question]
```

State machine via `useQuiz` hook:
```
idle → loading → question → answering → next → [question|results]
```

### LeaderboardView

```
Navbar
Typography.Heading "Leaderboard"
LeaderboardTable
Pagination controls (Button atoms)
```

---

## File Conventions

- Every atom/molecule/organism folder has an `index.ts` that re-exports the default component.
- Component files are `PascalCase.tsx`.
- `*.stories.tsx` files (Storybook) are co-located (optional, can be added later).
- No barrel files at the `components/` root — import from the specific layer (`components/atoms/Button`).

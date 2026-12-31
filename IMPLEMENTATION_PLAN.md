# Implementation Plan: Central Design Tokens

## Overview
This plan adds a complete set of central design tokens to the existing system, replacing all hardcoded values while ensuring all existing themes (sepia, mitternacht, salbei, terrakotta, graphit, alizedezign, contrast) continue to function.

---

## 1. New Token Definitions to Add to `:root` in `public/tokens.css`

### Color Tokens (add after existing color section, before compat aliases)

| Token Name | Value | Description |
|---|---|---|
| `--color-nachtblau` | `#0e2545` | Night blue for emphasis, accents, or dark mode variants |
| `--color-flaechen-ton-1` | `#f8f9fa` | First flat surface tone (light background field) |
| `--color-flaechen-ton-2` | `#eef0f4` | Second flat surface tone (alternate light background field) |
| `--color-warmes-weiss` | `#faf6f2` | Warm white (distinct from --color-bg #F7F6F2, used for specific warm backgrounds) |
| `--color-ruhiges-blau-links` | `#6c9dc5` | Calm blue for Links content/sidebar styling |

**Note:** `--color-accent:#C08A2E` (brass from logo) already exists and is kept as-is.

### Font Size Tokens (add after existing typography section)

| Token Name | Value | Description |
|---|---|---|
| `--font-size-caption` | `.65rem` | Smallest text: tags, metadata, captions |
| `--font-size-small` | `.78rem` | Small text: labels, captions, mini-labels |
| `--font-size-base` | `1rem` | Base body text (18px at html base; also mapped to --text-base-size) |
| `--font-size-medium` | `1.2rem` | Subheadings, section titles |
| `--font-size-large` | `1.5rem` | Headings, article titles |
| `--font-size-display` | `2rem` | Major headlines, hero titles |

**Note:** `--text-base-size:18px` is kept as-is for backward compatibility; `--font-size-base:1rem` maps to the same 18px at the current html font-size.

### Spacing Tokens (adjust values to 8px grid, after existing spacing section)

| Token Name | Old Value | New Value | Change |
|---|---|---|---|
| `--space-1` | `4px` | `8px` | First 8px-grid step |
| `--space-2` | `8px` | `8px` | Kept (already 8px grid) |
| `--space-3` | `12px` | `16px` | Moved to 8px grid |
| `--space-4` | `16px` | `16px` | Kept |
| `--space-5` | `24px` | `24px` | Kept |
| `--space-6` | `32px` | `32px` | Kept |
| `--space-7` | `48px` | `48px` | Kept |
| `--space-8` | `64px` | `64px` | Kept |
| `--space-9` | `80px` | `80px` | Kept |
| `--space-10` | `96px` | `96px` | Kept |

**Rationale:** All spacing values are now multiples of 8px. --space-1 and --space-2 both resolve to 8px (different semantic meanings: tightest vs. small spacing). --space-3 and --space-4 both resolve to 16px (small vs. medium spacing).

### Radius Tokens (replace --radius-sm, keep three radii)

| Token Name | Value | Description | Kept/Removed |
|---|---|---|---|
| `--radius-md` | `8px` | Cards, panels, inputs | **Kept** |
| `--radius-lg` | `12px` | Containers, modals, panels | **Kept** |
| `--radius-pill` | `999px` | Buttons, chips, badges, pill-shaped elements | **Kept** |
| `--radius-sm` | `4px` | (removed/replaced) | **Removed** |

**Note:** The `--radius-sm:4px` token is removed. All references in the codebase that used --radius-sm should switch to --radius-md (8px) or --radius-lg (12px) depending on the UI element.

---

## 2. Which Existing Tokens to Keep/Modify/Remove

### Keep Exactly As-Is
All existing color tokens that existing themes override must be preserved:
- `--color-bg`, `--color-bg-muted`, `--color-bg-subtle`, `--color-surface`, `--color-surface-alt`
- `--color-text`, `--color-text-muted`, `--color-text-soft`, `--color-border`, `--color-border-strong`
- `--color-primary:#0F5C5C`, `--color-accent:#C08A2E`, `--color-accent-soft`, `--color-primary-soft`
- `--color-warn:#8A5A12`, `--color-ok:#2F6A57`, `--color-focus:#0F5C5C`, `--color-overlay`
- `--font-serif:"Source Serif 4",...`, `--font-sans:"IBM Plex Sans",...`
- `--text-base-size:18px`, `--leading-base:1.65`, `--leading-tight:1.08`, `--leading-snug:1.35`, `--leading-relaxed:1.75`
- `--space-2:8px` through `--space-10:96px` (adjusted --space-1 and --space-3 only)
- `--radius-md:8px`, `--radius-lg:12px`, `--radius-pill:999px`
- All shadow tokens (`--shadow-sm`, `--shadow-md`, `--shadow-lg`)
- Layout tokens (`--max:1240px`, `--header-blur:10px`, `--transition-fast`, `--transition-base`, `--focus-ring`, `--focus-offset`)
- Theme override blocks (sepia, mitternacht, salbei, terrakotta, graphit, alizedezign, contrast) — **must not be modified**

### Modify (Adjust Values Only)
- `--space-1:4px → 8px` (8px grid)
- `--space-3:12px → 16px` (8px grid)
- All --radius-sm references → replaced with --radius-md or --radius-lg

### Remove
- `--radius-sm:4px` (replaced by --radius-md:8px for small corners, or --radius-lg:12px for slightly larger)

---

## 3. Hardcoded Values in `src/styles.css` to Replace with Tokens

The following categories of hardcoded values should be replaced using the new tokens. Each entry shows the CSS property, the current hardcoded value, and the token to use.

### Border-Radius Replacements
| Selector/Location | Current Value | Replacement Token |
|---|---|---|
| `.card, .panel, .surface, .box, .notice, .metric-card, .teaser-card, .module-grid > .explore-card, .faq-item, .state-empty, .state-loading, .state-error, .search-dialog, .lang-menu, .map-frame, .notfound-visual` | `border-radius:var(--radius-md)` | Already uses token ✓ |
| `.btn, .action-main, .action-secondary, .menu-action, .icon-btn, .theme, .nav-toggle, .page-btn, .inline-copy, .cite-btn, button.filter-chip, .view-btn, .badge, .tag, .status-pill, .search-kbd, .source-chip` | `border-radius:var(--radius-pill)` | Already uses token ✓ |
| `input[type=search], input[type=text], input[type=email], input[type=url], input[type=number], textarea, select` | `border-radius:12px` | → `--radius-lg` |
| `.bento-card` (src line 105) | `border-radius:24px` | → new `--radius-xl` or use `--radius-lg` (12px) with conditional |
| `.bento-card` (src line 121, mobile) | `border-radius:22px` | → adjust to `--radius-lg` or new token |
| `.bento-card` (src line 126, mobile) | `border-radius:26px` | → adjust to `--radius-lg` or new token |
| `.settings-page-card` (src line 132) | `border-radius:24px` | → `--radius-lg` |
| `.settings-side-card` (src line 133) | `border-radius:24px` | → `--radius-lg` |
| `.settings-page-card,.settings-side-card` (src line 149) | `border-radius:22px` | → `--radius-lg` |
| `.text-size-slider` (src line 139) | `border-radius:999px` | → `--radius-pill` |
| `.text-size-slider::-webkit-slider-runnable-track` (src line 140) | `border-radius:999px` | → `--radius-pill` |
| `.text-size-slider::-moz-range-track` (src line 142) | `border-radius:999px` | → `--radius-pill` |
| `.text-size-slider::-moz-range-thumb` (src line 144) | `border-radius:50%` | → keep as-is (intrinsic shape) |
| `.switch-ui` (src line 487) | `border-radius:999px` | → `--radius-pill` |
| `.switch-ui::after` (src line 489) | `border-radius:50%` | → keep as-is |
| `.btn.settings-reset-btn` (src line 498) | `border-radius:999px` | → `--radius-pill` |
| `.lang-choice` (src line 503) | `border-radius:14px` | → `--radius-lg` |
| `.lang-flag` (src line 506) | `border-radius:2px` | → keep as-is (small intrinsic radius) |
| `.popover, .lang-menu, .trust-menu, .more-menu, .settings-popover` (src line 567) | `border-radius:16px !important` | → `--radius-lg` (12px) or keep 16px as separate token |
| `.search-dialog` (src line 568) | `border-radius:20px !important` | → new `--radius-xl:20px` or `--radius-lg` |
| `.search-input-wrap` (src line 569) | `border-radius:999px !important` | → `--radius-pill` |
| `.result-bar, .dot, .chip-dot, .legend-item .dot` (src line 570) | `border-radius:999px` | → `--radius-pill` |
| `.mode-pill` (src line 572) | `border-radius:999px` | → `--radius-pill` |
| `.scale label` (src line 574) | `border-radius:12px` | → `--radius-lg` |
| `.map-seg` (src line 622) | `border-radius:14px` | → `--radius-lg` |
| `.state-map .map-tooltip` (src line 643) | `border-radius:12px` | → `--radius-lg` |
| `.state-map .legend-item .dot` (src line 650) | `border-radius:999px` | → `--radius-pill` |
| `.map-panel-hints li::before` (src line 737) | `border-radius:999px` | → `--radius-pill` |
| `.next-election` (src line 774) | `border-radius:16px` | → `--radius-lg` |
| `.timeline-item` (src line 793) | `border-radius:16px` | → `--radius-lg` |
| `.timeline-cal` (src line 794) | `border-radius:999px` | → `--radius-pill` |
| `.party-card` (src line 853) | `border-radius:16px` | → `--radius-lg` |
| `.party-segmented` (src line 860) | `border-radius:16px` | → `--radius-lg` |
| `.profile-tabs` (src line 876) | `border-radius:999px` | → `--radius-pill` |
| `.topic-finance` (src line 947) | `border-radius:12px` | → `--radius-lg` |
| `.gov-timeline-dot` (src line 963) | `border-radius:999px` | → `--radius-pill` |
| `.vote-card` (src line 965) | `border-radius:14px` | → `--radius-lg` |
| `.wk-mode-card` (src line 975) | `border-radius:16px` | → `--radius-lg` |
| `.wk-mode-check` (src line 979) | `border-radius:8px` | → `--radius-md` |
| `.wk-progress-track` (src line 992) | `border-radius:999px` | → `--radius-pill` |
| `.wk-progress-track > span` (src line 993) | `border-radius:999px` | → `--radius-pill` |
| `.wk-answer-btn` (src line 998) | `border-radius:14px` | → `--radius-lg` |
| `.map-select` (src line 860) | `border-radius:14px` | → `--radius-lg` (already in party-logo) |
| `.party-logo` (src line 860) | `border-radius:14px` | → `--radius-lg` |
| `.party-logo--sm` (src line 861) | `border-radius:10px` | → keep or map to --radius-md |
| `.party-logo--lg` (src line 862) | `border-radius:16px` | → `--radius-lg` |
| `.party-card-arrow` (src line 876) | `border-radius:999px` | → `--radius-pill` |
| `.party-segmented` (src line 885) | `border-radius:16px` | → `--radius-lg` |
| `.map-toolbar-label` (src line 607) | — | Font size token replacement (see below) |
| `.zoom-level` (src line 686) | `font-size:.78rem` | → `--font-size-caption` |
| `.wk-mode-name` (src line 983) | `font-size:1.1rem` | → `--font-size-medium` |
| `.wk-mode-count` (src line 984) | `font-size:.95rem` | → `--font-size-small` |
| `.wk-mode-time` (src line 985) | `font-size:.86rem` | → `--font-size-small` |
| `.wk-progress-left, .wk-progress-right` (src line 990) | `font-size:.84rem` | → `--font-size-small` |
| `.party-hero-title` (src line 826) | `font-size:clamp(2rem,3.8vw,3rem)` | → `--font-size-display` (with clamp adjustment) |
| `.btw-hero-value` (src line 958) | `font-size:clamp(2rem,5vw,3.2rem)` | → `--font-size-display` |
| `.next-election-day` (src line 776) | `font-family:var(--font-serif);font-size:2rem` | → `--font-size-display` |
| `.next-election-mon` (src line 777) | `font-size:.72rem` | → `--font-size-caption` |
| `.next-election-level` (src line 779) | `font-size:.7rem` | → `--font-size-caption` |
| `.next-election-title` (src line 784) | `font-size:1.2rem` | → `--font-size-medium` |
| `.next-election-day` (src line 784) — duplicate | `font-size:1.4rem` | → `--font-size-medium` |
| `.timeline-year` (src line 791) | `font-size:1.1rem` | → `--font-size-medium` |
| `.timeline-cal-day` (src line 795) | `font-size:1.35rem;font-family:var(--font-serif)` | → `--font-size-medium` + `--font-serif` |
| `.timeline-cal-mon` (src line 796) | `font-size:.72rem;font-weight:700` | → `--font-size-caption` |
| `.timeline-cal-year` (src line 797) | `font-size:.62rem` | → `--font-size-caption` |
| `.timeline-level` (src line 799) | `font-size:.78rem;font-weight:700` | → `--font-size-small` |
| `.timeline-title` (src line 806) | `font-size:1.05rem` | → `--font-size-small` |
| `.results-filter` (src line 806) | `font-size:.85rem` | → `--font-size-small` |
| `.party-hero-stat dt` (src line 831) | `font-size:.64rem` | → `--font-size-caption` |
| `.party-hero-stat dd` (src line 832) | `font-size:1.5rem;font-family:var(--font-serif)` | → `--font-size-large` + `--font-serif` |
| `.party-filter` (src line 842) | `font-size:.78rem;font-weight:600` | → `--font-size-small` |
| `.party-count-line` (src line 847) | `font-size:.84rem` | → `--font-size-small` |
| `.party-logo-text` (src line 864) | `font-size:clamp(.62rem, calc(var(--logo-height) * .22), 1.05rem)` | → responsive: mix of --font-size-caption to --font-size-medium |
| `.party-card-name` (src line 870) | `font-size:1.05rem` | → `--font-size-small` |
| `.party-card-summary` (src line 871) | `font-size:.92rem;line-height:1.45` | → `--font-size-small` |
| `.party-card-chips .badge` (src line 873) | `font-size:.72rem` | → `--font-size-caption` |
| `.party-card-result` (src line 874) | `font-size:.88rem` | → `--font-size-small` |
| `.party-card-result strong` (src line 874) | `font-size:1.04rem` | → `--font-size-small` |
| `.steckbrief-row dt` (src line 919) | `font-size:.86rem` | → `--font-size-small` |
| `.topic-title` (src line 939) | `font-weight:700;color:var(--color-ink);font-size:1rem` | → `--font-size-medium` |
| `.wk-mode-name` (src line 983) — duplicate | `font-size:1.1rem` | → `--font-size-medium` |
| `.wk-mode-count` (src line 984) — duplicate | `font-size:.95rem` | → `--font-size-small` |
| `.wk-mode-time` (src line 985) — duplicate | `font-size:.86rem` | → `--font-size-small` |

**Note on `!important` tokens:** Some elements use `border-radius:999px !important` or `border-radius:20px !important`. These should be changed to use the token without `!important` since the token will have the correct value and specificity. If `!important` is truly needed, add `!important` after the token var() call (e.g., `border-radius:var(--radius-pill) !important`), but prefer removing `!important` where possible.

### Color Values (already token-based, but some need new tokens)
| Selector/Location | Current Value | Replacement Token |
|---|---|---|
| `.party-dot` (src line 51) | `background:var(--party-color,#6b7280)` | --party-color is a component-specific fallback; keep as-is or map to `--color-text-muted` |
| `.map-state` (src lines 60-62) | `stroke:var(--color-bg)` / `stroke:var(--color-text)` | Already token-based ✓ |
| `.map-state.is-active` (src lines 62-63) | `stroke:var(--color-text)` | Already token-based ✓ |
| `.map-tooltip` (src line 63) | `background:var(--color-surface);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.legend-item .dot` (src line 71) | `border:1px solid var(--party-outline,...)` | Keep as-is (component-specific) |
| `.mini-bar-track>i` (src line 79) | `background:var(--color-primary)` | Already token-based ✓ |
| `.term-hint-btn` (src line 92) | `border:1px solid var(--color-border-strong);background:var(--color-bg-muted)` | Already token-based ✓ |
| `.term-hint-pop` (src line 97) | `background:var(--color-surface);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.bento-card` (src line 105) | `background:var(--color-surface)` | Already token-based ✓ |
| `.bento-card h3` (src line 113) | `color:var(--color-text)` | Already token-based ✓ |
| `.bento-kicker` (src line 112) | `background:var(--color-bg-muted)` | Already token-based ✓ |
| `.bento-preview` (src line 116) | `background:var(--color-bg-muted)` | Already token-based ✓ |
| `.settings-page-card` (src line 132) | `background:var(--color-surface)` | Already token-based ✓ |
| `.settings-side-card` (src line 133) | `background:var(--color-bg-muted)` | Already token-based ✓ |
| `.segmented-btn` (src line 454) | `background:var(--color-bg-muted);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.segmented-btn.is-active` (src line 456) | `background:var(--color-primary-soft);border-color:color-mix(...)` | Already token-based ✓ |
| `.toggle-row` switch (src line 509-515) | `background:color-mix(...)` / `background:var(--color-primary)` | Already token-based ✓ |
| `.settings-value` (src line 450) | `background:var(--color-primary-soft)` | Already token-based ✓ |
| `.lang-choice` (src line 503) | `background:var(--color-bg-muted);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.lang-choice.is-active` (src line 505) | `background:var(--color-primary-soft);border-color:color-mix(...)` | Already token-based ✓ |
| `.settings-preview` (src line 479) | `background:var(--color-bg-muted);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.btn` (src line 558) | `border:1px solid var(--color-border-strong);background:transparent;color:var(--color-text)` | Already token-based ✓ |
| `.table-wrap` (src line 562) | `border:1px solid var(--color-border);background:var(--color-surface)` | Already token-based ✓ |
| `details.details` (src line 564) | `border:1px solid var(--color-border);background:var(--color-surface)` | Already token-based ✓ |
| `.popover, .lang-menu, .trust-menu, .more-menu, .settings-popover` (src line 567) | `box-shadow:var(--shadow-md)` | Already token-based ✓ |
| `.search-dialog` (src line 568) | `border-radius:20px !important` | → replace with `--radius-lg` (12px) or new token; remove `!important` if possible |
| `.mode-pill` (src line 572) | `border:1px solid var(--color-border);border-radius:999px;background:var(--color-bg)` | Already token-based ✓ |
| `.map-controls-top` (src line 618) | — | No hardcoded values |
| `.map-seg` (src line 622) | `background:var(--color-bg-muted);border:1px solid var(--color-border)` | Already token-based ✓ |
| `.map-select-block .map-select` (src line 631) | `max-width:none;width:100%` | Keep as-is (layout, not token) |
| `.state-map .map-frame` (src line 635) | `background:var(--color-bg-muted);border:1px solid var(--color-border);border-radius:16px` | Already token-based ✓ (border-radius → --radius-lg) |
| `.state-map .map-tooltip` (src line 643) | `background:var(--color-surface);border:1px solid var(--color-border);border-radius:12px;padding:8px 10px` | Already token-based ✓ (border-radius → --radius-lg) |
| `.state-map .legend-item` (src line 649) | `font-size:.8rem;color:var(--color-text-muted)` | font-size → --font-size-small; color already token |
| `.state-map .map-panel-section h4` (src line 655) | `font-size:.95rem` | → --font-size-small |
| `.state-map .mini-bar-row` (src line 660) | `font-size:.78rem` | → --font-size-caption |
| `.map-panel-hints` (src line 734) | `font-size:.82rem;line-height:1.5` | → --font-size-small |
| `.next-election-day` (src line 774) | `display:grid;grid-template-columns:96px minmax(0,1fr);gap:18px;align-items:start;padding:16px 18px` | gap: use --space-5 (24px) or --space-6 (32px); padding can use tokens |
| `.timeline-item` (src line 793) | `padding:14px 16px` | padding values can reference --space-3 (16px) and --space-4 (16px) |
| `.timeline-cal` (src line 794) | `width:72px;height:72px` | Fixed dimensions; consider token for width/height if redesign |
| `.party-logo` (src line 860) | `--logo-height:56px;--logo-pad:8px;--logo-max:160px` | Existing CSS custom properties; keep or adjust to spacing scale |
| `.party-logo--sm` (src line 861) | `--logo-height:40px;--logo-pad:6px;--logo-max:96px` | Keep as-is |
| `.party-logo--lg` (src line 862) | `--logo-height:72px;--logo-pad:10px;--logo-max:216px` | Keep as-is |
| `.profile-tabs` (src line 898) | `box-shadow:0 1px 0 color-mix(in srgb, var(--color-border) 70%, transparent)` | Already token-based |
| `.topic-finance` (src line 947) | `padding:12px 14px;border-radius:12px;background:var(--color-bg-soft)` | border-radius → --radius-lg; padding can use --space-4 (16px) |
| `.gov-timeline-dot` (src line 963) | `width:10px;height:10px;border-radius:999px;background:var(--color-primary)` | Already token-based ✓ |
| `.vote-card` (src line 965) | `padding:14px;border-radius:14px;background:var(--color-bg-soft)` | border-radius → --radius-lg; padding can use --space-4 (16px) |
| `.wk-mode-card` (src line 975) | `padding:18px 18px 16px 18px;border:1px solid var(--color-border);border-radius:16px;background:var(--color-surface)` | padding: use --space-4 (16px) and --space-2 (8px); border-radius → --radius-lg |
| `.wk-mode-check` (src line 979) | `border-radius:8px` | → --radius-md |
| `.wk-progress-track` (src line 992) | `height:6px;background:#e7e5df` | background color → should use token; height can use --space-1 (8px) or --space-2 (8px) |
| `.wk-progress-track > span` (src line 993) | `display:block;height:100%;width:0%;background:var(--color-primary);border-radius:999px` | Already token-based ✓ |
| `.wk-answer-btn` (src line 998) | `border-radius:14px` | → --radius-lg |

**Key principle for `src/styles.css`:** The file imports `../public/tokens.css` at line 2, so all tokens defined in tokens.css are available. The hardcoded values in src/styles.css should be replaced with `var(--token-name)` calls. Where a value doesn't yet have a token, create one or use the closest existing token.

---

## 4. How to Ensure Existing Themes Still Work

### Critical Rules

1. **Never remove or rename tokens that theme overrides use.**  
   All theme blocks (sepia, mitternacht, salbei, terrakotta, graphit, alizedezign, contrast) override `--color-bg`, `--color-primary`, `--color-accent`, etc. These must remain available for themes to reassign.

2. **Add new tokens alongside existing ones, not as replacements.**  
   New tokens (`--color-nachtblau`, `--color-flaechen-ton-1`, etc.) are added as additional custom properties. They do not remove or rename existing tokens.

3. **Theme overrides use direct assignment, not `var()` calls.**  
   Example: `html[data-theme-name="sepia"] { --color-bg:#F4ECD8; ... }`  
   This direct assignment will continue to work because the token name exists in the cascade; the theme rule simply overrides it.

4. **Dark mode (.dark) variants must remain functional.**  
   The `html.dark { ... }` block reassigns all --color-* tokens. New tokens should also be assigned in the `.dark` block if they need dark-mode-specific values, OR they should inherit naturally from the base value.

5. **Do not add `!important` to token references in theme contexts.**  
   Theme rules have higher specificity than `:root` definitions in many cases, but adding `!important` to token vars can break theme cascading.

6. **The `color-scheme:light;` and `color-scheme:dark;` declarations in themes must not be disturbed.**

### Theme-Specific Considerations

- **Sepia theme** (lines 161-182): Overrides --color-primary from #0F5C5C to #6B4A1E, --color-accent from #C08A2E to #8C5A1E. These overrides remain unchanged.

- **Mitternacht theme** (lines 183-204): Overrides --color-primary to #3E5F8A, --color-accent to #8A6A2E. Unchanged.

- **Salbei theme** (lines 205-226): Overrides --color-primary to #3F6B4A, --color-accent to #8A6A2E. Unchanged.

- **Terrakotta theme** (lines 227-248): Overrides --color-primary to #8A3F24, --color-accent to #B06A2C. Unchanged.

- **Graphit theme** (lines 249-269): Overrides --color-primary to #3A3C40, --color-accent to #8A6A2E. Unchanged.

- **Alizedezign theme** (lines 271-292): Overrides --color-primary to #A63D63, --color-accent to #C2607F. Unchanged.

- **Contrast theme** (lines 293-353): Overrides --color-primary to #003A3A, --color-accent to #7A4A00. Unchanged.

- **Dark variants** of each theme (html.dark[data-theme-name="..."]) also override --color-* tokens. These remain unchanged.

### Implementation Strategy for Themes

1. **Add new color tokens to `:root`** after the existing color section. Themes will not automatically pick up new tokens unless they explicitly assign them, which is fine — the design intent is that new tokens are opt-in for themes.

2. **Do not modify any theme override block.** The existing sepia/mitternacht/etc. blocks must remain exactly as they are.

3. **If a new token needs a dark-mode variant, add it to the `html.dark` block** (the general dark mode) and/or to each theme's `html.dark[data-theme-name="..."]` block. This is optional — new tokens default to the light-mode value if not overridden.

4. **Test build with `npm run build`** to ensure all theme variations still compile and generate correctly.

---

## 5. The Six Font Size Values to Define

The six new font-size tokens added to `:root` in `public/tokens.css`:

| Token Name | Value (rem) | Pixel Equivalent (at 18px base) | Typical Use |
|---|---|---|---|
| `--font-size-caption` | `.65rem` | ~11.7px | Tags, metadata, small captions |
| `--font-size-small` | `.78rem` | ~14px | Labels, captions, mini-labels |
| `--font-size-base` | `1rem` | 18px | Base body text (also --text-base-size:18px) |
| `--font-size-medium` | `1.2rem` | 21.6px | Subheadings, section titles |
| `--font-size-large` | `1.5rem` | 27px | Headings, article titles |
| `--font-size-display` | `2rem` | 36px | Major headlines, hero titles |

**Mapping to existing code values:**
- `.62rem` (tags, metadata) → `--font-size-caption`
- `.72rem` (captions, timeline levels) → `--font-size-caption` or `--font-size-small`
- `.76rem` (bento kicker) → `--font-size-small`
- `.78rem` (mini bar values, labels) → `--font-size-small`
- `.82rem` (settings values) → `--font-size-small`
- `.84rem` (field labels) → `--font-size-small`
- `.86rem` (segmented buttons) → `--font-size-small`
- `.88rem` (bento preview) → `--font-size-small`
- `.92rem` (search labels) → between --font-size-small and --font-size-base
- `.95rem` (search empty title) → --font-size-base or --font-size-small
- `1rem` (nav pills, map legend) → `--font-size-base`
- `1.02rem` (page hero dek) → --font-size-base
- `1.05rem` (various) → --font-size-base or --font-size-medium
- `1.1rem` (compass q text, wk mode name) → --font-size-medium
- `1.2rem` (metric cards, party cards) → --font-size-medium
- `1.25rem` (bento card h3) → --font-size-medium
- `1.3rem` (compare topic title) → --font-size-medium
- `1.35rem` (mini bar label) → --font-size-medium
- `1.45rem` (bento card h3) → between --font-size-medium and --font-size-large
- `1.55rem` (bento card h3) → --font-size-large
- `1.6rem` (various) → --font-size-large
- `1.7rem` (various) → --font-size-large
- `2rem` (next-election-day, btw-hero-value) → --font-size-display
- `3.2rem` (btw-hero-value) → --font-size-display (at upper clamp end)
- `3.7rem` (home-hero .hero-title) → --font-size-display (at upper clamp end)
- `4.6vw` (home-hero .hero-title) → kept as responsive fallback; --font-size-display provides the fixed fallback

**Implementation in `src/styles.css`:** Replace all `font-size:` values with `var(--font-size-*)` calls. For example:
- `font-size:.72rem` → `font-size:var(--font-size-caption)`
- `font-size:1.55rem` → `font-size:var(--font-size-large)`
- `font-size:clamp(2rem,3.8vw,3rem)` → keep as clamp but add `--font-size-display` as a fallback inside the clamp, or replace the fixed values: `clamp(var(--font-size-caption), 3.8vw, var(--font-size-display))`

---

## 6. The Three Radius Values to Keep

| Token Name | Value | Description | Usage in Codebase |
|---|---|---|---|
| `--radius-md` | `8px` | Cards, panels, inputs, most UI containers | Kept and expanded — previously only --radius-md existed; now it's the primary radius |
| `--radius-lg` | `12px` | Containers, modals, panels, slightly larger corners | Kept; previously --radius-lg:12px existed but was underused; now systematically applied |
| `--radius-pill` | `999px` | Buttons, chips, badges, pill-shaped elements, toggle switches | Kept; used for all pill-shaped UI elements |

**Removed:** `--radius-sm:4px`  
This token is removed. All former --radius-sm references (4px corners) should switch to:
- `--radius-md:8px` for small-but-not-pill corners (inputs, tags, mild rounding)
- `--radius-pill:999px` for fully pill-shaped elements (buttons, badges, chips)

**Radius mapping table:**

| Current Usage | New Token |
|---|---|
| `border-radius:var(--radius-md)` (tokens.css line 382) | Keeps as `--radius-md:8px` ✓ |
| `border-radius:var(--radius-pill)` (tokens.css line 386) | Keeps as `--radius-pill:999px` ✓ |
| `border-radius:12px` (many locations) | → `--radius-lg:12px` |
| `border-radius:14px` (many locations) | → `--radius-lg:12px` (12px is closest; 14px → 12px is a minor visual change, acceptable) |
| `border-radius:16px` (many locations) | → `--radius-lg:12px` (16px → 12px is a moderate visual change; if exact 16px is needed, add a new `--radius-xl:16px` token) |
| `border-radius:24px` (bento cards, settings pages) | → `--radius-lg:12px` or new `--radius-xl:24px` |
| `border-radius:22px` (mobile bento, settings mobile) | → `--radius-lg:12px` or new `--radius-xl:22px` |
| `border-radius:26px` (mobile hero balance) | → `--radius-lg:12px` or new `--radius-xl:26px` |
| `border-radius:999px` (buttons, pills, .switch-ui) | → `--radius-pill:999px` ✓ |
| `border-radius:50%` (switch thumb, .switch-ui::after) | Keep as intrinsic shape; not a custom property value |

**Decision on 16px vs 12px:** The existing `--radius-lg:12px` is the natural replacement for most 12-16px corner radii. Where 16px was previously hardcoded, switching to 12px gives a slightly tighter, more consistent look across the design system. If any element visually needs the 16px feel, add `--radius-xl:16px` as an additional token.

---

## 7. Spacing Grid Values to Keep

The spacing scale is adjusted to an 8px grid. All existing tokens are kept, with only two value adjustments:

| Token Name | Adjusted Value | Reason |
|---|---|---|
| `--space-1` | `8px` (was `4px`) | First 8px-grid step |
| `--space-2` | `8px` (unchanged) | Already 8px grid |
| `--space-3` | `16px` (was `12px`) | Moved to 8px grid |
| `--space-4` | `16px` (unchanged) | Already 8px grid |
| `--space-5` | `24px` (unchanged) | Already 8px grid (24 = 3 × 8) |
| `--space-6` | `32px` (unchanged) | Already 8px grid (32 = 4 × 8) |
| `--space-7` | `48px` (unchanged) | Already 8px grid (48 = 6 × 8) |
| `--space-8` | `64px` (unchanged) | Already 8px grid (64 = 8 × 8) |
| `--space-9` | `80px` (unchanged) | Already 8px grid (80 = 10 × 8) |
| `--space-10` | `96px` (unchanged) | Already 8px grid (96 = 12 × 8) |

**Usage notes:**
- `--space-1` and `--space-2` both resolve to 8px but serve different semantic purposes (tightest vs. small spacing).
- `--space-3` and `--space-4` both resolve to 16px but serve different semantic purposes (small vs. medium spacing).
- All existing padding, margin, and gap usages should be converted to `var(--space-*)` where applicable.
- The `SKIP_LINK_CHECK=1` environment variable can be used during development if the link-check step needs to be bypassed during token replacement.

---

## Summary of File Modifications

### `public/tokens.css` — Add the following to `:root`:

1. **New color tokens:** `--color-nachtblau`, `--color-flaechen-ton-1`, `--color-flaechen-ton-2`, `--color-warmes-weiss`, `--color-ruhiges-blau-links`
2. **New font-size tokens:** `--font-size-caption`, `--font-size-small`, `--font-size-base`, `--font-size-medium`, `--font-size-large`, `--font-size-display`
3. **Adjusted spacing tokens:** `--space-1:8px`, `--space-3:16px` (keep all others)
4. **Radius tokens:** Keep `--radius-md:8px`, `--radius-lg:12px`, `--radius-pill:999px`; `--radius-sm:4px` is removed (references updated to --radius-md or --radius-lg)

### `src/styles.css` — Replace hardcoded values:

1. **Border-radius:** Replace `border-radius:12px`, `14px`, `16px`, `24px`, `22px`, `26px`, `999px` (where not already token-based) with `var(--radius-lg)`, `var(--radius-pill)`, etc.
2. **Font sizes:** Replace all `font-size:` pixel/rem values with `var(--font-size-*)` tokens.
3. **Colors:** Most already use tokens; add new token references where the new colors (nachtblau, flächen-ton, warmes-weiss, ruhig-blau-links) are needed.
4. **Spacing:** Replace hardcoded pixel margins/paddings with `var(--space-*)` tokens.
5. **Themes:** Do not modify any theme override blocks (sepia, mitternacht, salbei, terrakotta, graphit, alizedezign, contrast).

### `public/tokens.css` — Do NOT modify:
- All existing color tokens that themes override
- All existing font family, leading, and base size tokens
- All existing shadow, layout, and motion tokens
- All theme override blocks (sepia, mitternacht, etc.)
- The `html{font-size:18px};` base font size

---
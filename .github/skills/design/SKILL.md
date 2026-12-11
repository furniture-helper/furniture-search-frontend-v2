---
name: design
description: Recreate the system's clean, editorial visual language with white and neutral surfaces, restrained blue accents, generous whitespace, subtle dividers, and accessible responsive layouts.
---

# System visual design language

Use this skill when creating interfaces for another part of the same system. Reproduce the visual language, not the original product's domain, content, or page-specific layouts. The intended feel is clean, calm, editorial, and functional: mostly white and pale neutral surfaces, readable dark text, selective blue emphasis, a subtle serif display accent, fine borders, restrained geometry, and generous whitespace.

## Design principles

- **Clarity before decoration:** Give the page one obvious focal point and a clear hierarchy. Use layout, type scale, and spacing to communicate importance instead of decorative chrome.
- **Quiet confidence:** Keep most surfaces white or pale neutral. Reserve stronger color for intentional emphasis and actions.
- **Editorial warmth:** Pair a practical sans-serif interface with a restrained, light serif accent for prominent display text where it suits the content.
- **Precise and lightweight:** Favor fine separators, simple alignment, and open space over heavy cards, deep shadows, gradients, or ornamental details.
- **Consistent restraint:** Reuse the same color roles, spacing rhythm, typography roles, and control geometry across pages.

## Palette and global tokens

The reference `globals.css` defines these light-theme values. Treat the values as a visual reference; adapt them into the target project's existing semantic token system rather than requiring identical CSS variable names.

| Role | Reference value | Guidance |
|---|---|---|
| Background | `#FFFFFF` (`oklch(1 0 0)`) | Default page and primary surface |
| Foreground | `oklch(0.145 0 0)` | Headings and primary text |
| Primary accent | `#1A73E8` | Links, primary actions, selected states, and focus emphasis |
| Accent foreground | `#FFFFFF` | Text and icons placed on the primary blue |
| Secondary accent | `#283350` | Occasional deep/navy brand surface or anchor |
| Soft accent surface | `#F6F6F6` | Quiet input or supporting surface |
| Secondary/muted surface | `oklch(0.97 0 0)` | Subtle control or content background |
| Muted foreground | `oklch(0.556 0 0)` | Supporting copy and secondary labels |
| Border/input | `oklch(0.922 0 0)` | Fine outlines and separators |
| Destructive | `oklch(0.577 0.245 27.325)` | Error and destructive states |

Use blue selectively so that it retains emphasis. Keep navy as an occasional stronger anchor rather than a second general-purpose action color. Borders should be subtle; muted text must remain comfortably readable. Preserve clear contrast between text, controls, and their backgrounds.

The source stylesheet includes a `.dark` token set, but the inspected interface is predominantly light. Use the light palette as the defining reference. If the target project requires dark mode, create a coherent semantic remapping; do not make dark surfaces the default interpretation of this design.

## Typography

- Use a clean sans-serif for body text, navigation, labels, and controls. The source declares Inter as its sans token and also loads Geist in the root layout; choose one reliable sans family in the target project and apply it consistently.
- Use a light editorial serif selectively for a display heading or short emphasis. The source imports Cormorant Garamond for a light serif treatment and also declares a Georgia serif token. Preserve the role and contrast, not necessarily both font files.
- Build hierarchy from a small, consistent set of sizes and weights: prominent heading, readable section titles, ordinary body copy, compact labels, and quiet supporting text.
- Avoid excessive bold, all-caps labels, and tiny low-contrast metadata. Emphasis should be deliberate.
- Keep line lengths comfortable and line-height generous for prominent headings and explanatory copy.

## Shape, borders, and effects

- Favor square or gently softened corners over pill-shaped controls and heavily rounded cards. The source theme's default radius is `0.625rem`, but many high-visibility buttons and controls use square corners; the overall impression is restrained rather than rounded.
- Use thin, low-contrast borders and occasional bottom dividers to organize content. Do not wrap every region in a separate card.
- Use little to no shadow. A light shadow is appropriate only when it clarifies layering or elevation.
- Avoid decorative gradients, glossy effects, thick outlines, floating embellishments, and unnecessary icon backgrounds.
- Keep icon style simple and consistent. Icons should clarify actions or add wayfinding, not act as decoration.

## Layout, spacing, and alignment

- Use a simple, consistent page shell with clear alignment edges and a restrained header/footer treatment where the application uses one.
- Constrain content to a comfortable reading width rather than stretching text and forms edge-to-edge on large screens.
- Use centered alignment for a focused, single-purpose focal area when appropriate. Keep multi-section information and supporting detail left-aligned for scanning.
- Align related headings, copy, inputs, actions, and content blocks to shared edges. Avoid arbitrary centering of individual elements inside otherwise left-aligned layouts.
- Create hierarchy with whitespace: generous separation between major sections, moderate gaps between related controls, and compact spacing for tightly related labels and values.
- Use consistent page padding and a predictable spacing scale. Do not fill empty space with unnecessary panels or decoration.
- On narrow screens, allow columns to stack, control rows to wrap, and text to reflow without horizontal overflow.

## Forms and interactive controls

- Match form fields and buttons to the visual system: clean neutral surfaces, subtle borders, square or gently softened corners, and clear blue focus/selection states.
- Make the primary action visually prominent without making every button equally loud. Secondary actions should be quieter and clearly differentiated.
- Use clear labels and concise supporting or validation text. Do not rely on placeholders as the only labels.
- Keep focus indicators visible and consistent with the blue accent. Disabled, loading, error, and success states should be perceptible and understandable; color must not be the only signal.
- Ensure buttons, links, checkboxes, and other controls have comfortable hit areas and consistent spacing.
- Use motion sparingly for functional feedback, and respect reduced-motion preferences.

## Responsive and accessible behavior

- Design mobile-first and verify both narrow and wide layouts. Avoid fixed widths that cause overflow or force cramped content.
- Preserve the same hierarchy across sizes. Reflow content rather than hiding essential information or actions.
- Use semantic headings, landmarks, labels, buttons, and links. Provide accessible names for icon-only controls.
- Maintain sufficient contrast for text, borders, focus indicators, and control states.
- Make keyboard focus visible, interactions keyboard-operable, and state changes understandable without relying on color alone.

## Applying this skill

- Inspect the target project's existing theme and shared components first. Reuse its token system and primitives when suitable.
- Apply this visual language to the target page's actual purpose and content. Do not bring over product/search-specific terminology, layouts, content, or behaviors unless independently required by that project.
- Keep global theme changes limited to genuinely shared visual rules; implement page-specific composition locally.
- Review the finished interface at mobile and desktop widths and check its interactive, loading, validation, error, and success states.

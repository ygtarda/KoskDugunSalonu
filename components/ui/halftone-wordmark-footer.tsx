"use client"

// Halftone Wordmark Footer — a site footer whose wordmark is set enormous and
// cropped by the bottom edge, printed as a field of halftone dots. Each dot is
// sized by how much of the letter covers its cell, so the type keeps its edges
// at any scale. Move across it and the dots part around the pointer on springs,
// warming in colour as they are pushed off their place; click and a shock ring
// runs through the word. Above it sit the studio line, tracked link columns and
// a back-to-top, separated by a hairline, all over a fine print grain.
//
// One file, React only. A 2D canvas for the dots and the grain, real anchors
// for the links. Scoped <style> with .hwf- prefix.

import * as React from "react"
import Link from "next/link"
import faqStyles from "../FaqAccordion.module.css"
import SunMoonThemeToggle from "./sun-moon-theme-toggle"

export interface HalftonePalette {
  /** The footer background. */
  background: string
  /** The dots at rest, and the text. */
  ink: string
  /** The colour a dot warms toward as it is pushed off its place. */
  warm: string
}

export type HalftonePreset = "night" | "paper" | "ember" | "cobalt" | "kosk"

export interface FooterLink {
  icon?: React.ReactNode
  accessibleName?: string
  desktopPlacement?: 'brand' | 'legal'
  wideOnMobile?: boolean
  pinOnMobile?: boolean
  label: string
  href?: string
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

export interface HalftoneWordmarkFooterProps {
  /** The giant word printed in dots. */
  wordmark?: string
  /** Top-left studio line. */
  label?: string
  /** The muted line under it. */
  meta?: string
  /** Link columns along the top. */
  columns?: FooterColumn[]
  collapseMobileColumns?: boolean
  /** Show the back-to-top link. It scrolls the window to 0. Defaults to true. */
  backToTop?: boolean
  /** Back to top button label text. Defaults to "Yukarı Çık ↑". */
  backToTopLabel?: string
  /** Show the Sun/Moon day/night theme toggle button. Defaults to true. */
  showThemeToggle?: boolean
  /** Copyright line displayed in bottom hairline rule. */
  preferences?: React.ReactNode
  copyright?: React.ReactNode
  /** Starting colours. Defaults to "kosk". */
  preset?: HalftonePreset
  /** Colour overrides, merged over the preset. */
  palette?: { background?: string; ink?: string; warm?: string }
  /** Distance between dot centres, in CSS px. Defaults to 6. */
  dotGap?: number
  /** How far the pointer pushes, in CSS px. Defaults to 80. */
  radius?: number
  /** How much of the word's cap height hangs below the bottom edge, 0–0.6. Defaults to 0.12. */
  crop?: number
  /** Print grain over everything, 0–1. Defaults to 0.4. */
  grain?: number
  /** Pointer and click response. Defaults to true. */
  interactive?: boolean
  /** Face for the wordmark. Heavy grotesks print best. */
  fontFamily?: string
  /** Weight of the wordmark. Defaults to 800. */
  fontWeight?: number
  /** Face for the small type. */
  monoFamily?: string
  /** Root height. A definite length, never a percentage. */
  height?: string
  /** Extra root class names. */
  className?: string
}

const PRESETS: { [K in HalftonePreset]: HalftonePalette } = {
  kosk: { background: "#1A1716", ink: "#EFECE6", warm: "#B8956E" },
  night: { background: "#0c0c0b", ink: "#e9e4da", warm: "#e9762b" },
  paper: { background: "#efebe3", ink: "#17150f", warm: "#c2361c" },
  ember: { background: "#160a06", ink: "#f2c48c", warm: "#ff5a1f" },
  cobalt: { background: "#0d1b4d", ink: "#dfe7ff", warm: "#ffcd3c" },
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Kurumsal & Mimari",
    links: [
      { label: "Salon Mimarisi", href: "/salon" },
      { label: "Fotoğraf Galerisi", href: "/galeri" },
      { label: "Hizmetler & Paketler", href: "/hizmetler" },
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "Misafir Yorumları", href: "/referanslar" },
    ],
  },
  {
    title: "Davetler & Seanslar",
    links: [
      { label: "Düğün Merasimi", href: "/hizmetler#dugun" },
      { label: "Kına Gecesi", href: "/hizmetler#kina" },
      { label: "Nişan & Söz Töreni", href: "/hizmetler#nisan" },
      { label: "Düğün Rehberi", href: "/rehber" },
      { label: "Sıkça Sorulan Sorular", href: "/sss" },
    ],
  },
  {
    title: "İletişim & Ulaşım",
    links: [
      { label: "0538 296 90 79", href: "tel:+905382969079" },
      { label: "WhatsApp Bilgi Hattı", href: "https://wa.me/905382969079" },
      { label: "Gülveren, Kutluhan Sk. No: 2/2", href: "/iletisim" },
      { label: "Randevu & Keşif Formu", href: "/iletisim" },
    ],
  },
]

// Canvas 2D strictly requires standard font family names without CSS var(...) custom properties!
const SANS_STACK = '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
const MONO_STACK = '"Outfit", "JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace'

// #region halftone
// Pure helpers, lifted out and executed by tests/halftone-wordmark-footer.test.mjs.

/** Hex → [r, g, b] in 0–255, or null for anything that isn't #rgb / #rrggbb. */
export function hwfHex(hex: string) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** Dot radius for a cell coverage in [0, 1]: area-true, refined spacing so dots don't fuse into chunky blocks. */
export function hwfRadius(coverage: number, gap: number) {
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage
  return Math.sqrt(c) * gap * 0.44
}

/**
 * One step of a dot's spring back to home, plus the push from a pointer at
 * (px, py) within radius r. Returns [x, y, vx, vy].
 */
export function hwfStep(
  x: number, y: number, vx: number, vy: number,
  hx: number, hy: number, px: number, py: number, r: number,
) {
  const dx = x - px
  const dy = y - py
  const d2 = dx * dx + dy * dy
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001
    const f = (1 - d / r) * 2.6
    vx += (dx / d) * f
    vy += (dy / d) * f
  }
  vx = (vx + (hx - x) * 0.05) * 0.84
  vy = (vy + (hy - y) * 0.05) * 0.84
  return [x + vx, y + vy, vx, vy]
}

/** How warm a dot is drawn: 0 at home, 1 once it is `span` px or more away. */
export function hwfWarmth(x: number, y: number, hx: number, hy: number, span: number) {
  const d = Math.hypot(x - hx, y - hy)
  return span > 0 ? Math.min(1, d / span) : 0
}

/** Font size that sets `measured` (width at 100px) to fill `width` exactly. */
export function hwfFitSize(measured: number, width: number) {
  return measured > 0 ? (width / measured) * 100 : 0
}
// #endregion

const HWF_CSS = `
.hwf-root {
  position: relative; width: 100%; height: var(--hwf-height); overflow: hidden; isolation: isolate;
  background: var(--hwf-bg); color: var(--hwf-ink); -webkit-font-smoothing: antialiased;
}
.hwf-root canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; max-width: none; }
.hwf-top {
  position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
  gap: 28px; padding: clamp(24px, 3.6vw, 44px) clamp(20px, 3.4vw, 48px) 0;
  font-family: var(--hwf-mono); font-size: 11px; letter-spacing: .16em; text-transform: uppercase; line-height: 1.8;
}
.hwf-brand strong { display: block; font-weight: 600; font-size: 13px; letter-spacing: .12em; color: var(--hwf-ink); }
.hwf-brand span { opacity: .55; font-size: 10.5px; display: block; margin-top: 4px; text-transform: none; letter-spacing: normal; }
.hwf-col h3 { margin: 0 0 8px 0; font: inherit; opacity: .75; font-weight: 600; color: #B8956E; }
.hwf-col ul { list-style: none; margin: 0; padding: 0; }
.hwf-col li { margin-bottom: 2px; }
.hwf-col a, .hwf-up {
  color: inherit; text-decoration: none; opacity: .82; background: none; border: 0; padding: 0;
  font: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer;
  background-image: linear-gradient(#B8956E, #B8956E); background-size: 0% 1px;
  background-repeat: no-repeat; background-position: 0 100%; transition: opacity .25s ease;
}
.hwf-social-icon { display: inline-flex; vertical-align: middle; margin-right: .45rem; color: #d4b59e; }
.hwf-col a:hover, .hwf-up:hover { opacity: 1; background-size: 100% 1px; color: #B8956E; }
.hwf-col a:focus-visible, .hwf-up:focus-visible { outline: 1px solid currentColor; outline-offset: 3px; opacity: 1; }
.hwf-rule {
  position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; gap: 16px;
  margin: clamp(18px, 2.4vw, 32px) clamp(20px, 3.4vw, 48px) 0; padding-top: 14px;
  border-top: 0.5px solid color-mix(in srgb, var(--hwf-ink) 18%, transparent);
  font-family: var(--hwf-mono); font-size: 10.5px; letter-spacing: .14em; text-transform: uppercase;
}
.hwf-actions {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}
.hwf-copyright { opacity: .5; font-size: 10px; text-transform: none; letter-spacing: normal; }
.hwf-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 820px) {
  .hwf-top { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); row-gap: 22px; }
  .hwf-brand { grid-column: 1 / -1; }
  .hwf-col li { margin-bottom: 0; }
  .hwf-col a, .hwf-up {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    padding: 0.35rem 0;
    width: 100%;
    font-size: 12px;
  }
  .hwf-rule { flex-direction: column; align-items: flex-start; gap: 12px; }
  .hwf-actions { width: 100%; display: flex; justify-content: space-between; align-items: center; }
}
@media (max-width: 1024px) {
  .hwf-root.site-minimal-footer { height: auto; padding-bottom: clamp(150px, 29vw, 290px); }
  .site-minimal-footer .hwf-top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem 1rem;
    font: 400 .9rem/1.4 var(--font-sans);
    letter-spacing: normal;
    text-transform: none;
  }
  .site-minimal-footer .hwf-brand,
  .site-minimal-footer .hwf-col:last-child { grid-column: 1 / -1; }
  .site-minimal-footer .hwf-brand strong {
    font: 400 clamp(1.6rem, 4vw, 2.5rem)/1.1 var(--font-serif);
    letter-spacing: -.025em;
  }
  .site-minimal-footer .hwf-brand span { font-size: .85rem; opacity: .78; }
  .site-minimal-footer .hwf-brand,
  .site-minimal-footer .hwf-col { text-align: center; }
  .site-minimal-footer .hwf-col h3 { color: #D4B59E; opacity: 1; margin-bottom: .25rem; }
  .site-minimal-footer .hwf-col a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    font-size: .86rem;
    overflow-wrap: anywhere;
  }
  .site-minimal-footer .hwf-col:last-child {
    border-top: 1px solid rgb(239 236 230 / 20%);
    padding-top: 1rem;
  }
  .site-minimal-footer .hwf-col:last-child ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 1rem;
  }
  .site-minimal-footer .hwf-wide { grid-column: 1 / -1; }
  .site-minimal-footer .hwf-rule { font: 400 .85rem/1.4 var(--font-sans); text-transform: none; }
  .site-minimal-footer .hwf-copyright { font-size: .78rem; opacity: .72; }
  .site-minimal-footer .hwf-up { width: auto; }
}
.hwf-mobile-links { display: none; }
.hwf-location, .hwf-legal { display: none; }
.hwf-preferences { color: #ccc3bb; }
.hwf-preferences button { min-height: 44px; }
.hwf-preferences button:hover { color: #d4b59e; }
.hwf-preferences button:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
@media (min-width: 768px) {
  .site-minimal-footer .hwf-top,
  .site-minimal-footer .hwf-rule {
    width: min(92%, 1120px);
    margin-inline: auto;
    font: 400 .91rem/1.45 var(--font-sans);
    letter-spacing: normal;
    text-transform: none;
  }
  .site-minimal-footer .hwf-top {
    grid-template-columns: 1.4fr 1fr 1fr 1fr;
    gap: clamp(1rem, 3vw, 3rem);
    padding-inline: 0;
  }
  .site-minimal-footer .hwf-brand,
  .site-minimal-footer .hwf-desktop-links { grid-column: auto; text-align: left; }
  .site-minimal-footer .hwf-brand strong {
    font: 400 clamp(1.45rem, 2.1vw, 1.9rem)/1.1 var(--font-serif);
    letter-spacing: -.035em;
  }
  .site-minimal-footer .hwf-brand span,
  .site-minimal-footer .hwf-location {
    font-size: .86rem;
    line-height: 1.55;
    max-width: 30ch;
    margin-top: .75rem;
    opacity: 1;
    color: #c4bab2;
    text-wrap: balance;
  }
  .site-minimal-footer .hwf-location { display: block; color: var(--hwf-ink); text-decoration: none; }
  .site-minimal-footer .hwf-col h3 {
    font: 600 .75rem/1.5 var(--font-sans);
    color: #d4b59e;
    letter-spacing: .095em;
    text-transform: uppercase;
    margin: .25rem 0 .65rem;
    opacity: 1;
  }
  .site-minimal-footer .hwf-col li { margin: 0; }
  .site-minimal-footer .hwf-col a {
    display: inline-flex;
    align-items: center;
    min-height: 1.95rem;
    width: auto;
    padding: 0;
    font-size: .91rem;
  }
  .site-minimal-footer .hwf-rule {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: .25rem 1.25rem;
    font-size: .8rem;
  }
  .site-minimal-footer .hwf-copyright { opacity: .76; font-size: inherit; }
  .hwf-legal { display: inline-flex; align-items: center; min-height: 44px; color: #ccc3bb; text-underline-offset: 3px; }
  .site-minimal-footer .hwf-actions { margin-left: auto; width: auto; }
  .site-minimal-footer .hwf-up { white-space: nowrap; }
  .site-minimal-footer .hwf-location:hover, .hwf-legal:hover { color: #d4b59e; text-decoration: underline; }
}
@media (min-width: 768px) and (max-width: 959px) {
  .site-minimal-footer .hwf-top { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .site-minimal-footer .hwf-brand {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    padding-bottom: 1.2rem;
    border-bottom: 1px solid rgb(239 236 230 / 18%);
  }
  .site-minimal-footer .hwf-brand span { grid-column: 1; max-width: none; margin-top: .3rem; }
  .site-minimal-footer .hwf-location { grid-area: 1 / 2 / 3 / 3; margin: 0; text-align: right; }
  .site-minimal-footer .hwf-copyright { flex-basis: 100%; }
}
@media (min-width: 768px) and (max-width: 1024px) {
  .site-minimal-footer .hwf-col a { min-height: 44px; }
}
@media (max-width: 767px) {
  .site-minimal-footer .hwf-desktop-links { display: none; }
  .site-minimal-footer .hwf-mobile-links:last-child {
    display: block;
    padding-top: 0;
    border-top: 0;
    text-align: start;
  }
  .site-minimal-footer .hwf-mobile-links:last-child details ul { display: block; }
  .site-minimal-footer .hwf-top { display: block; padding: 1.25rem clamp(.8rem, 4vw, 1.5rem) 0; }
  .site-minimal-footer .hwf-brand span { display: none; }
  .site-minimal-footer .hwf-mobile-contact { margin: .8rem auto .4rem; max-width: 30rem; }
  .site-minimal-footer .hwf-mobile-links .hwf-mobile-contact ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: .45rem;
  }
  .site-minimal-footer .hwf-mobile-contact li { grid-column: auto; }
  .site-minimal-footer .hwf-mobile-contact li:last-child { grid-column: 1 / -1; }
  .site-minimal-footer .hwf-mobile-contact li:last-child a {
    max-width: 34ch;
    color: #d2cac3;
    font-weight: 400;
    text-wrap: balance;
    margin: 0 auto;
  }
  .hwf-mobile-contact :is(a[href^="tel:"], a[href^="https://wa.me/"]) {
    border: 1px solid #d4b59e55;
    border-radius: .65rem;
    background: #d4b59e0b;
  }
  .site-minimal-footer .hwf-mobile-contact .hwf-social-icon { margin-right: .35rem; }
  .site-minimal-footer .hwf-rule {
    margin: 0 clamp(.8rem, 4vw, 1.5rem);
    border: 0;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: .4rem 0;
    align-items: center;
    font-size: .8rem;
  }
  .site-minimal-footer .hwf-copyright {
    grid-column: 1 / -1;
    text-align: center;
    line-height: 1.55;
  }
  .site-minimal-footer .hwf-copyright span { display: inline-block; }
  .site-minimal-footer .hwf-preferences { grid-area: 2 / 2; }
  .site-minimal-footer .hwf-actions { display: contents; }
  .site-minimal-footer .hwf-up {
    grid-area: 2 / 3;
    justify-self: end;
    letter-spacing: normal;
    white-space: nowrap;
  }
  .site-minimal-footer .hwf-mobile-links summary { min-height: 44px; }

  .site-minimal-footer .hwf-mobile-contact a {
    display: flex;
    justify-content: center;
    text-align: center;
    font-size: clamp(.75rem, 3.5vw, .88rem);
    opacity: 1;
    font-weight: 600;
  }
  .hwf-mobile-links details {
    border-top: 1px solid rgb(239 236 230 / 20%);
  }
  .hwf-mobile-links details:last-child { border-bottom: 1px solid rgb(239 236 230 / 20%); }
  .hwf-mobile-links summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    min-height: 44px;
    color: #D4B59E;
    cursor: pointer;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    font-weight: 600;
    list-style: none;
  }
  .hwf-mobile-links summary:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
  .hwf-mobile-links summary::-webkit-details-marker { display: none; }
  .hwf-mobile-links summary > span:last-child { flex-basis: 26px; height: 26px; }
  .hwf-mobile-links details ul { padding-inline-start: .65rem; }
  .hwf-mobile-links details a { display: flex; justify-content: flex-start; text-align: start; }
}

@media (prefers-reduced-motion: reduce) {
  .hwf-col a, .hwf-up { transition: none; }
}
`

function FooterLinks({ links }: { links: FooterLink[] }) {
  return (
    <ul>
      {links.map((l) => (
        <li key={l.label} className={l.wideOnMobile ? "hwf-wide" : undefined}>
          {l.href?.startsWith("/") ? (
            <Link href={l.href} prefetch={false}>{l.label}</Link>
          ) : (
            <a
              href={l.href || "#"}
              aria-label={l.accessibleName}
              target={l.href?.startsWith("http") ? "_blank" : undefined}
              rel={l.href?.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {l.icon && <span className="hwf-social-icon">{l.icon}</span>}{l.desktopPlacement === "brand" ? l.label.replace("No: ", "No:\u00a0") : l.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function HalftoneWordmarkFooter({
  wordmark = "KÖŞK",
  label = "Köşk Düğün Salonu",
  meta = "1.000 Kişilik Kapalı Düğün Salonu · Polatlı / Ankara",
  columns = DEFAULT_COLUMNS,
  collapseMobileColumns = false,
  backToTop = true,
  backToTopLabel = "YUKARI ÇIK ↑",
  showThemeToggle = true,
  preferences,
  copyright = "© 2026 Köşk Düğün Salonu Polatlı. Tüm Hakları Saklıdır.",
  preset = "kosk",
  palette,
  dotGap = 6.5,
  radius = 84,
  crop = 0.10,
  grain = 0.35,
  interactive = true,
  fontFamily = SANS_STACK,
  fontWeight = 800,
  monoFamily = MONO_STACK,
  height = "560px",
  className = "",
}: HalftoneWordmarkFooterProps) {
  const colors = { ...(PRESETS[preset] || PRESETS.kosk), ...(palette || {}) }
  const rootRef = React.useRef(null as HTMLElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const opts = React.useRef({ colors, dotGap, radius, crop, grain, interactive, fontFamily, fontWeight, wordmark })
  opts.current = { colors, dotGap, radius, crop, grain, interactive, fontFamily, fontWeight, wordmark }
  const key = [wordmark, dotGap, crop, grain, fontFamily, fontWeight, colors.background, colors.ink, colors.warm].join("|")

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let dpr = 1
    let px = -1e5
    let py = -1e5
    let raf = 0
    let visible = false
    let needsLayout = true
    let awake = true
    let ring = { x: 0, y: 0, t: -1 }
    // Flat arrays: x, y, vx, vy, hx, hy, r per dot.
    let dots = new Float32Array(0)
    let count = 0
    let grainPattern: CanvasPattern | null = null
    const ink = hwfHex(opts.current.colors.ink) || [239, 236, 230]
    const warm = hwfHex(opts.current.colors.warm) || [184, 149, 110]

    const layout = () => {
      needsLayout = false
      const o = opts.current
      const rect = root.getBoundingClientRect()
      // Guarantee valid non-zero dimensions even during early mount
      w = Math.max(window.innerWidth || 360, Math.round(rect.width))
      h = Math.max(480, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)

      // Set the word once, at a size that fills the width, on a 1x mask canvas.
      const mask = document.createElement("canvas")
      mask.width = w
      mask.height = h
      const m = mask.getContext("2d", { willReadFrequently: true })
      if (!m) return

      // Clean font family: must not contain CSS custom variables var(...)
      let fontStack = o.fontFamily || SANS_STACK
      if (fontStack.includes("var(")) {
        fontStack = SANS_STACK
      }

      const weight = o.fontWeight || 800
      let face = `${weight} 100px ${fontStack}`
      m.font = face
      // Verify canvas accepted the font syntax; if not, fallback to bulletproof stack
      if (!m.font || m.font === "10px sans-serif") {
        fontStack = '"Helvetica Neue", Arial, sans-serif'
        face = `${weight} 100px ${fontStack}`
        m.font = face
      }

      const word = o.wordmark || "KÖŞK"
      const m100 = m.measureText(word)
      const measuredW = Math.max(10, m100.width)
      // Ascent at 100px: for Turkish letters with umlauts like "Ö", actualBoundingBoxAscent is accurate
      const ascent100 = Math.max(72, m100.actualBoundingBoxAscent || 82)

      // Determine bottom of the top navigation & hairline rule
      const ruleEl = root.querySelector(".hwf-rule") as HTMLElement | null
      const ruleBottom = (ruleEl && ruleEl.offsetTop > 0)
        ? Math.round(ruleEl.offsetTop + ruleEl.offsetHeight)
        : Math.round(h * 0.40)
      // Safe top margin: no dot and no part of the wordmark should rise above this line
      const safeTop = ruleBottom + 24
      const availableH = Math.max(120, h - safeTop)
      const completeWordmark = root.classList.contains("site-minimal-footer") && window.matchMedia("(max-width: 1024px)").matches
      const c = completeWordmark ? 0 : Math.max(0, Math.min(0.4, o.crop ?? 0.10))

      // Maximum font size fitting horizontal width (94% of container width)
      const fitByWidth = (w * 0.94 / measuredW) * 100
      // Maximum font size fitting vertical space below hairline rule so accents never overlap:
      // top = baseline - ascent = (h + ascent*c) - ascent = h - ascent*(1 - c)
      // We require top >= safeTop  =>  fit * (ascent100 * (1 - c) / 100) <= (h - safeTop)
      const effectiveAscentRatio = (ascent100 * (1 - c)) / 100
      const fitByHeight = (availableH / (effectiveAscentRatio + (completeWordmark ? 0.18 : 0))) * 0.94

      const fit = Math.max(36, Math.round(Math.min(fitByWidth, fitByHeight)))
      m.font = `${weight} ${fit}px ${fontStack}`
      const box = m.measureText(word)
      const actualAscent = Math.max(fit * 0.72, box.actualBoundingBoxAscent || fit * 0.82)

      // Calculate baseline: position it near bottom so bottom crop is applied,
      // but ensure (baseline - actualAscent) >= safeTop
      let baseline = completeWordmark
        ? h - Math.ceil((box.actualBoundingBoxDescent || 0) + 10)
        : h + Math.round(actualAscent * c)
      if (baseline - actualAscent < safeTop) {
        baseline = Math.round(safeTop + actualAscent + 6)
      }

      m.fillStyle = "#000000"
      m.textBaseline = "alphabetic"

      // Spread characters across the width to the edges without increasing vertical height
      const chars = Array.from(word)
      const charWidths = chars.map((ch) => m.measureText(ch).width)
      const sumCharW = charWidths.reduce((acc, cw) => acc + cw, 0)
      const targetW = Math.min(w * 0.94, Math.max(w * 0.88, sumCharW))

      if (chars.length > 1 && targetW > sumCharW) {
        // Extended grotesk stance (up to 18% wider letterforms) + airy horizontal tracking
        const stretchRatio = Math.min(1.18, Math.max(1.0, 1 + (targetW - sumCharW) / (sumCharW * 2.6)))
        const stretchedSumW = sumCharW * stretchRatio
        const extraSpacing = Math.max(0, (targetW - stretchedSumW) / (chars.length - 1))
        const totalSpan = stretchedSumW + extraSpacing * (chars.length - 1)
        const startX = (w - totalSpan) / 2

        let currX = startX
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i]
          const cw = charWidths[i]
          m.save()
          m.translate(currX, baseline)
          if (stretchRatio !== 1) {
            m.scale(stretchRatio, 1)
          }
          m.fillText(ch, 0, 0)
          m.restore()
          currX += cw * stretchRatio + extraSpacing
        }
      } else {
        // Fallback for single character or small screens
        m.fillText(word, (w - box.width) / 2, baseline)
      }

      // Only the strip below the navigation can contain dots.
      const maskTop = Math.max(0, Math.floor(safeTop - Math.max(3, o.dotGap || 6.5)))
      if (maskTop >= h) {
        count = 0
        return
      }
      const img = m.getImageData(0, maskTop, w, h - maskTop).data

      const baseGap = o.dotGap || 6.5
      const gap = completeWordmark
        ? Math.max(2.5, baseGap * Math.min(1, fit / 300))
        : Math.max(3, baseGap)
      const cols = Math.ceil(w / gap)
      const rows = Math.ceil(h / gap)
      const tmp: number[] = []
      for (let gy = 0; gy < rows; gy++) {
        const hy = gy * gap + gap / 2
        // Strict guard: NEVER place halftone dots in the navigation / hairline rule zone!
        if (hy < safeTop) continue

        for (let gx = 0; gx < cols; gx++) {
          // Coverage: average alpha over a 3×3 sample of the cell
          let sum = 0
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3))
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3))
              sum += img[((y - maskTop) * w + x) * 4 + 3]
            }
          }
          const cov = sum / (9 * 255)
          if (cov < 0.08) continue
          const hx = gx * gap + gap / 2
          tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap))
        }
      }
      dots = new Float32Array(tmp)
      count = tmp.length / 7

      // A fixed tile of print grain, drawn once and laid over every frame.
      if (!grainPattern && o.grain > 0) {
        const tile = document.createElement("canvas")
        tile.width = tile.height = 256
        const grain = tile.getContext("2d")
        if (grain) {
          const pixels = grain.createImageData(256, 256)
          for (let i = 0; i < pixels.data.length; i += 4) {
            const value = Math.random() * 255
            pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
            pixels.data[i + 3] = Math.random() < 0.5 ? 0 : 255
          }
          grain.putImageData(pixels, 0, 0)
          grainPattern = ctx.createPattern(tile, "repeat")
        }
      }
      awake = true
    }

    const draw = (now: number) => {
      const o = opts.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = o.colors.background
      ctx.fillRect(0, 0, w, h)

      const r = o.interactive && !reduced ? Math.max(0, o.radius) : 0
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t
      const ringR = ringAge * 0.9
      let moving = false
      for (let i = 0; i < count; i++) {
        const j = i * 7
        let x = dots[j]
        let y = dots[j + 1]
        let vx = dots[j + 2]
        let vy = dots[j + 3]
        const hx = dots[j + 4]
        const hy = dots[j + 5]
        if (!reduced && (r > 0 || ringAge < 900)) {
          if (ringAge < 900) {
            const dx = hx - ring.x
            const dy = hy - ring.y
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26)
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900)
              vx += (dx / d) * f
              vy += (dy / d) * f
            }
          }
          const s = hwfStep(x, y, vx, vy, hx, hy, px, py, r)
          x = s[0]
          y = s[1]
          vx = s[2]
          vy = s[3]
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true
          else {
            x = hx
            y = hy
            vx = 0
            vy = 0
          }
          dots[j] = x
          dots[j + 1] = y
          dots[j + 2] = vx
          dots[j + 3] = vy
        }
        const k = hwfWarmth(x, y, hx, hy, 28)
        ctx.fillStyle =
          k > 0.02
            ? "rgb(" +
              Math.round(ink[0] + (warm[0] - ink[0]) * k) + "," +
              Math.round(ink[1] + (warm[1] - ink[1]) * k) + "," +
              Math.round(ink[2] + (warm[2] - ink[2]) * k) + ")"
            : o.colors.ink
        ctx.beginPath()
        ctx.arc(x, y, dots[j + 6], 0, 6.2832)
        ctx.fill()
      }

      if (grainPattern && o.grain > 0) {
        ctx.globalAlpha = Math.min(1, o.grain) * 0.09
        ctx.globalCompositeOperation = "overlay"
        ctx.fillStyle = grainPattern
        ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = "source-over"
      }
      // Sleep once everything is home and nothing is pushing.
      awake = moving || ringAge < 900
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      if (needsLayout) layout()
      draw(now)
      if (awake) raf = requestAnimationFrame(loop)
    }

    const wake = () => {
      awake = true
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }

    const toLocal = (e: PointerEv) => {
      const b = canvas.getBoundingClientRect()
      return [e.clientX - b.left, e.clientY - b.top]
    }
    const onMove = (e: PointerEv) => {
      if (!opts.current.interactive || reduced) return
      const p = toLocal(e)
      px = p[0]
      py = p[1]
      wake()
    }
    const onLeave = () => {
      px = -1e5
      py = -1e5
      wake()
    }
    const onDown = (e: PointerEv) => {
      if (!opts.current.interactive || reduced) return
      if ((e.target as HTMLElement).closest("a,button")) return
      const p = toLocal(e)
      ring = { x: p[0], y: p[1], t: performance.now() }
      wake()
    }

    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)

    const ro = new ResizeObserver(() => {
      needsLayout = true
      wake()
    })
    ro.observe(root)

    // Prepare the first static frame in idle time before scrolling reaches the footer.
    // Keep the interactive loop asleep until the wordmark is close to the viewport.
    let idle: number | undefined
    const prepare = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !needsLayout || visible || idle !== undefined) return
      if (typeof window.requestIdleCallback !== "function") return
      idle = window.requestIdleCallback(() => {
        idle = undefined
        if (!needsLayout || visible || document.hidden) return
        layout()
        draw(performance.now())
      })
    }, { rootMargin: "900px 0px" })
    prepare.observe(root)

    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true
      if (visible && (needsLayout || awake)) wake()
    }, { rootMargin: "180px 0px" })
    io.observe(root)

    // A web font that lands late re-sets the word in its real face.
    let alive = true
    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return
        needsLayout = true
        wake()
      })
    }

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      prepare.disconnect()
      if (idle !== undefined) window.cancelIdleCallback(idle)
      io.disconnect()
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
    }
  }, [key])

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer
      ref={rootRef}
      className={"hwf-root " + className}
      style={
        {
          "--hwf-height": height,
          "--hwf-bg": colors.background,
          "--hwf-ink": colors.ink,
          "--hwf-mono": monoFamily,
        } as React.CSSProperties
      }
    >
      <style dangerouslySetInnerHTML={{ __html: HWF_CSS }} />
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="hwf-sr">{wordmark}</span>
      <div className="hwf-top">
        <div className="hwf-brand">
          <strong>{label}</strong>
          <span>{meta}</span>
          {columns.flatMap(col => col.links).filter(l => l.desktopPlacement === "brand").map(l => (
            <a className="hwf-location" key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label.replace("No: ", "No:\u00a0")}</a>
          ))}
        </div>
        {columns.map((col) => (
          <nav className={collapseMobileColumns ? "hwf-col hwf-desktop-links" : "hwf-col"} key={col.title} aria-label={col.title}>
            <h3>{col.title}</h3>
            <FooterLinks links={col.links.filter(l => !l.desktopPlacement)} />
          </nav>
        ))}
        {collapseMobileColumns && (
          <nav className="hwf-mobile-links hwf-col" aria-label="İletişim ve site bağlantıları">
            <div className="hwf-mobile-contact">
              <FooterLinks links={columns.flatMap(({ links }) => links.filter((link) => link.pinOnMobile))} />
            </div>
            {columns.map(({ title, links }) => (
              <details key={title} className="animated-disclosure slow-disclosure">
                <summary>
                  <span>{links.some((link) => link.pinOnMobile) ? "Diğer iletişim bağlantıları" : title}</span>
                  <span className={faqStyles.indicator} aria-hidden="true" />
                </summary>
                <FooterLinks links={links.filter((link) => !link.pinOnMobile)} />
              </details>
            ))}
          </nav>
        )}
      </div>
      <div className="hwf-rule">
        {copyright ? <span className="hwf-copyright">{copyright}</span> : null}
        {preferences && <span className="hwf-preferences">{preferences}</span>}
        {columns.flatMap(col => col.links).filter(l => l.desktopPlacement === "legal" && l.href).map(l => (
          <Link className="hwf-legal" key={l.label} href={l.href!} prefetch={false}>{l.label}</Link>
        ))}
        <div className="hwf-actions">
          {showThemeToggle ? (
            <SunMoonThemeToggle size={44} sky={true} defaultTheme="light" storageKey="kosk_theme" />
          ) : null}
          {backToTop ? (
            <button type="button" className="hwf-up" onClick={toTop}>
              {backToTopLabel}
            </button>
          ) : null}
        </div>
      </div>
    </footer>
  )
}

type PointerEv = PointerEvent

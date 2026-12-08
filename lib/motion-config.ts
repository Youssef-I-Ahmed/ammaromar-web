/**
 * Switches for the extra motion layer (lib/fx/motion.js).
 * Everything is on so we can see it all, then measure (Lighthouse) and turn off what feels heavy.
 * All of it is skipped automatically for visitors with "reduce motion" turned on.
 */
export const MOTION = {
  /** Headlines slide up word by word from behind a mask (replaces the old typing effect). */
  textReveal: true,
  /** First-screen intro: hero photo, subtitle and button. */
  heroIntro: true,
  /** Geometric background patterns drift left/right with the scroll (bands, side rail, big logo shape). */
  patternDrift: true,
  /** Header slides away while scrolling down and comes back on scroll up. */
  headerAutoHide: true,
  /** Thin reading-progress line at the top. */
  progressBar: true,
  /** Buttons lean toward the mouse (desktop only). */
  magneticButtons: true,
  /** Company cards tilt in 3D under the mouse (desktop only). */
  cardTilt: true,
  /** Small custom cursor (desktop only). */
  cursor: true,
  /**
   * Page transition between pages:
   * - 'stairs'  : "double stairs" — columns close in from top and bottom alternately, then open the same way.
   * - 'curtain' : "curtain wipe / slide-up reveal" — one dark panel with the logo slides up off the new page.
   * - false     : no transition.
   */
  pageTransition: 'stairs' as 'stairs' | 'curtain' | false,
  /** Footer brand and links reveal. */
  footerReveal: true,
};
export type MotionConfig = typeof MOTION;

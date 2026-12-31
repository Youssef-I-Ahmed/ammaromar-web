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
  /** A refresh always opens the page from its top (and drops a #company from the address). false = the browser goes back to where it was. */
  refreshToTop: true,
  /** Thin reading-progress line at the top. */
  progressBar: true,
  /**
   * Shared site standard (docs/SITE-STANDARDS.md in connectedgroup-web), in app/standard.css:
   * activeTab: 'soft' = soft tinted pill behind the current tab, 'line' = the old 1.5px line. 'soft' also sets hover to 1.1 (was 1.15).
   * fullMenu: phone menu fills the screen, the burger turns into an X, the language button is at its bottom. false = the old small card.
   * smallMenu: the phone menu is a small card that drops out under the round button, with the language beside the button and the page still in view, as on Connected Flow and Connected Identity. false = the menu over the whole screen (fullMenu).
   * navFold: from 768px up, past the top the header folds into one round button in the corner and the pages pour out of it. false = headerAutoHide there too.
   * foldMark: what the menu button shows: 'lines' = a menu icon of three lines, the peak of the A, marching down for as long as it is open (as the waves run on Connected Flow); 'bars' = a menu icon of three stripes drawn from the logo, the peak of the A upside down; 'left' = its triangle A; 'logo' = the whole AO.
   * menuIcon: the phone's menu button shows the same moving icon as the desktop's (it plays every mobileLoop seconds) and turns into the X when open. false = three plain lines.
   * menuRail: a moving drawing beside the links of the small phone menu: the triangle of the A for each page, filled one by one by a gold light every mobileLoop seconds (lib/fx/menu-rail.js). false = links only.
   * footerSizes: top row of the desktop footer in the shared sizes (name 49px, columns 268 / 55).
   * footerRtl: Arabic footer from 768px up mirrored like Connected Flow's: brand far right, companies, Support far left; copyright right, Back to top left. false = the English order.
   * footerRtlPhone: the same order on phones.
   * footerWord: the big AMMAR OMAR has the same letter size as Connected Group's (117 desktop, 30.3 phone, name 12.4 on phones). false = as wide as it (158 / 41 / 17).
   * mobileLoop: touch screens have no hover or tap effects; what moves there plays by itself, once every this many seconds
   *   (menu icon, wordmark light, Start Your Journey light and sparkles). It was 8.
   * menuStays: phones: past the top only the logo leaves, the menu button stays in its place. false = both hide going down and come back going up (headerAutoHide).
   */
  standard: {
    activeTab: 'soft' as 'soft' | 'line',
    fullMenu: true,
    smallMenu: true,
    navFold: true,
    foldMark: 'lines' as 'lines' | 'bars' | 'left' | 'logo',
    menuIcon: true,
    menuRail: true,
    footerSizes: true,
    footerRtl: true,
    footerRtlPhone: true,
    footerWord: true,
    mobileLoop: 3,
    menuStays: true,
  },
  /** Long paragraphs fill in word by word while scrolling (Story / About). Off: felt like too much. */
  inkReveal: false,
  /** Buttons lean toward the mouse (desktop only). Off: felt like too much. */
  magneticButtons: false,
  /**
   * Company cards on hover (desktop only):
   * - 'lift'      : card rises with a soft long shadow, the Read More button gets a sliding arrow,
   *                 and a thin gold light runs along the card's edge following the mouse.
   * - 'spotlight' : a soft warm light follows the mouse over the card and its edge lights up.
   * - 'tilt'      : 3D tilt + glare (old one).
   * - false       : the original design hover.
   */
  cardHover: 'lift' as 'lift' | 'spotlight' | 'tilt' | false,
  /**
   * Custom cursor (desktop only):
   * - 'arrow' : small rounded arrow that turns toward the direction you move (Curzr-style).
   * - 'dot'   : small dot that grows over links (old one).
   * - false   : normal system cursor.
   */
  cursor: 'arrow' as 'arrow' | 'dot' | false,
  /**
   * Home companies section (desktop): 'deck' = the 9 cards wait as a pile and deal out into a grid while you scroll,
   * 'scroll' = the original sideways scroll. Phones get the same deck in 2 columns.
   */
  companiesLayout: 'deck' as 'deck' | 'scroll',
  /** Contact page: the geometric pattern on the left panel flows up on its own, in a seamless loop. */
  contactPatternLoop: true,
  /** Loading screen on the first visit, until fonts and first-screen images are ready. */
  /** 'split' = logo panel that splits diagonally (Yousef's sketch); 'stairs' = old counter + dark columns; false = off */
  preloader: 'split' as 'split' | 'stairs' | false,
  /** "Start your journey": rotating light on the border all the time, zoom + warm fill + sparkles on hover. */
  ctaGlow: true,
  /**
   * Section to section on the Home page: the About section lifts up and fades while the companies
   * section rises into place and owns the screen (it pins right under the header, no empty space above).
   */
  sectionTransitions: true,
  /** Read More buttons: a lighter hover from the same family (zoom + warm gold fill), no always-on light. */
  readMoreHover: true,
  /**
   * Page transition between pages:
   * - 'split'   : same diagonal split as the preloader (halves close, logo locks, then split open).
   * - 'stairs'  : "double stairs" — columns close in from top and bottom alternately, then open the same way.
   * - 'curtain' : "curtain wipe / slide-up reveal" — one dark panel with the logo slides up off the new page.
   * - false     : no transition.
   */
  pageTransition: 'split' as 'split' | 'stairs' | 'curtain' | false,
  /**
   * iPhones only: the company cards and the sections move exactly with the page instead of 0.6 to 0.8 seconds behind it,
   * and the header is a plain tint instead of a blur of what runs under it. false = as on every other phone.
   */
  iphoneLight: true,
  /** Footer brand and links reveal. */
  footerReveal: true,
  /**
   * Footer ideas: all five are on so you can compare, switch off the ones you don't want.
   * revealFooter: the page slides up and uncovers a footer that waits underneath (laptop/desktop only).
   * wordmark: huge "AMMAR OMAR" across the bottom; a gold light follows the mouse over the letters.
   * pattern: the site's geometric pattern, very faint, behind the footer (off: removed at the client's request).
   * ctaBand: "Let's connect" band with the Start Your Journey button right before the footer (not on Contact).
   * extras: social icons turn gold on hover, copyright line, Back to top button.
   * boldBrand: bigger left block (AO mark + larger name, tagline and icons) so it balances the link columns.
   */
  footer: {
    revealFooter: true,
    wordmark: true,
    pattern: false,
    ctaBand: true,
    extras: true,
    boldBrand: true,
  },
};
export type MotionConfig = typeof MOTION;

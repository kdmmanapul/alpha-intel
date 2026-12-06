"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import localFont from "next/font/local";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AppSurface } from "@/lib/native/runtime";
import { hapticLight } from "@/lib/native/haptics";
import {
  INTRO_REPLAY_EVENT,
  hasSeenIntro,
  hasShownIntroThisSession,
  introModeFor,
  isIntroAllowedOn,
  markIntroShownThisSession,
  rememberIntroClosed,
  setIntroOpen,
  shouldAutoOpenIntro,
} from "@/lib/intro/introState";
import { useNativeRuntime } from "../native/NativeRuntimeProvider";
import { INTRO_SLIDES } from "./introSlides";
import styles from "./AppIntro.module.css";

// Brand fonts from docs/alpha_intel_design/_brand/fonts. Not preloaded: they
// download only when the intro actually opens.
const anton = localFont({
  src: "./fonts/Anton-Regular.ttf",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--ai-font-display",
  fallback: ["Impact", "sans-serif"],
});

const montserrat = localFont({
  src: [
    { path: "./fonts/Montserrat-500.ttf", weight: "500" },
    { path: "./fonts/Montserrat-800.ttf", weight: "800" },
  ],
  display: "swap",
  preload: false,
  variable: "--ai-font-body",
  fallback: ["system-ui", "sans-serif"],
});

const LAST = INTRO_SLIDES.length - 1;
const SWIPE_DISTANCE = 0.25; // share of the screen width
const SWIPE_VELOCITY = 500; // px/s, a quick flick changes screen too
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

const slideVariants = {
  enter: (direction: number) => ({ x: direction * 56, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -56, opacity: 0 }),
};

/**
 * "What is Alpha Intel?" — three screens.
 * - Phones (mobile browser and the native apps): full screen, the first time
 *   the app is opened.
 * - Desktop: a popup with a "Don't show this again" box, once per browser
 *   session until the box is ticked.
 * Replayable from Profile through requestIntroReplay().
 */
export default function AppIntro() {
  const { ready, surface } = useNativeRuntime();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  // Direction drives the slide animation: 1 = forward, -1 = back.
  const [{ index, direction }, setPosition] = useState({ index: 0, direction: 1 });

  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const firstSurfaceRef = useRef<AppSurface | null>(null);
  const autoHandledRef = useRef(false);
  const pressedBackdropRef = useRef(false);

  // Decided once per page load, on the surface the app started on (so resizing
  // a desktop window never switches the rules), and only once the visitor is on
  // a page where the intro is allowed (not sign-in, legal or offline pages).
  useEffect(() => {
    if (!ready || autoHandledRef.current) return;
    firstSurfaceRef.current ??= surface;
    if (!isIntroAllowedOn(pathname)) return;
    autoHandledRef.current = true;
    const firstSurface = firstSurfaceRef.current;
    const memory = { seen: hasSeenIntro(), shownThisSession: hasShownIntroThisSession() };
    if (!shouldAutoOpenIntro(firstSurface, pathname, memory)) return;
    if (introModeFor(firstSurface) === "popup") markIntroShownThisSession();
    setDontShowAgain(false);
    setPosition({ index: 0, direction: 1 });
    setOpen(true);
  }, [ready, surface, pathname]);

  useEffect(() => {
    const replay = () => {
      autoHandledRef.current = true;
      // The box reflects what is stored, so unticking it brings the popup back.
      setDontShowAgain(hasSeenIntro());
      setPosition({ index: 0, direction: 1 });
      setOpen(true);
    };
    window.addEventListener(INTRO_REPLAY_EVENT, replay);
    return () => window.removeEventListener(INTRO_REPLAY_EVENT, replay);
  }, []);

  const mode = introModeFor(surface);
  const visible = open && ready;

  const goNext = useCallback(
    () => setPosition((p) => (p.index >= LAST ? p : { index: p.index + 1, direction: 1 })),
    [],
  );

  const goBack = useCallback(
    () => setPosition((p) => (p.index <= 0 ? p : { index: p.index - 1, direction: -1 })),
    [],
  );

  const close = useCallback(() => {
    rememberIntroClosed(mode, dontShowAgain);
    setOpen(false);
  }, [mode, dontShowAgain]);

  const start = useCallback(() => {
    hapticLight();
    close();
  }, [close]);

  // While open: lock page scroll, move focus in (and back out on close), and
  // let other first-visit popups know to wait.
  useEffect(() => {
    if (!visible) return;
    setIntroOpen(true);
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      const restore = restoreFocusRef.current;
      if (restore && document.contains(restore)) restore.focus({ preventScroll: true });
      setIntroOpen(false);
    };
  }, [visible]);

  // Keyboard: ← → change screen, Escape closes, Tab stays inside.
  useEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goBack();
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab" && dialog) {
        const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !dialog.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown, true);

    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [visible, goNext, goBack, close]);

  // Next turns into Start on the last screen, Back is disabled on the first,
  // and resizing across the desktop breakpoint swaps popup and full screen: if
  // the focused element just went away, keep focus in the dialog.
  useEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) {
      (primaryRef.current ?? dialog).focus({ preventScroll: true });
    }
  }, [index, visible, mode]);

  const onDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const width = dialogRef.current?.clientWidth ?? window.innerWidth;
    const { offset, velocity } = info;
    if (offset.x < -width * SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) goNext();
    else if (offset.x > width * SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) goBack();
  };

  const slide = INTRO_SLIDES[index];
  const isFirst = index === 0;
  const isLast = index === LAST;

  const slideBody = (
    <>
      <div className={styles.artBox}>
        <Image
          className={styles.art}
          src={slide.illustration}
          alt=""
          width={300}
          height={300}
          draggable={false}
          loading="eager"
          unoptimized
        />
      </div>
      <div className={styles.copy}>
        <p className={styles.kicker}>{slide.kicker}</p>
        <h2 className={styles.headline}>
          {slide.headline[0]}
          <br />
          {slide.headline[1] ? `${slide.headline[1]} ` : null}
          <em>{slide.highlight}</em>
        </h2>
        <p className={styles.desc}>{slide.description}</p>
      </div>
    </>
  );

  const slideProps = {
    className: styles.slide,
    role: "group",
    "aria-roledescription": "slide",
    "aria-label": `${index + 1} of ${INTRO_SLIDES.length}`,
    drag: "x" as const,
    dragConstraints: { left: 0, right: 0 },
    dragElastic: { left: isLast ? 0.15 : 0.6, right: isFirst ? 0.15 : 0.6 },
    dragMomentum: false,
    onDragEnd,
  };

  const isPopup = mode === "popup";
  const fade = {
    initial: reduceMotion ? false : { opacity: 0 },
    animate: { opacity: 1 },
    exit: reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 },
    transition: { duration: 0.2, ease: "easeOut" as const },
  };

  const dialog = (
        <motion.div
          key={isPopup ? "app-intro-card" : "app-intro"}
          ref={dialogRef}
          className={`${styles.dialog} ${isPopup ? styles.popup : styles.fullscreen} ${anton.variable} ${montserrat.variable}`}
          role="dialog"
          aria-modal="true"
          aria-roledescription="carousel"
          aria-label="Welcome to Alpha Intel"
          tabIndex={-1}
          {...(isPopup
            ? {
                initial: reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 },
                animate: { opacity: 1, scale: 1, y: 0 },
                exit: reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, y: 12 },
                transition: { duration: 0.22, ease: "easeOut" as const },
              }
            : fade)}
        >
          <div className={styles.frame}>
            <div className={styles.top}>
              <Image
                className={styles.logo}
                src="/images/intro/alpha-intel-logo_white_480w.png"
                alt="Alpha Intel"
                width={120}
                height={9}
                loading="eager"
                unoptimized
              />
              {isLast ? null : (
                <button type="button" className={styles.skip} onClick={close} aria-label="Skip intro">
                  Skip
                </button>
              )}
            </div>

            <div className={styles.stage}>
              {reduceMotion ? (
                <motion.div key={slide.id} {...slideProps}>
                  {slideBody}
                </motion.div>
              ) : (
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={slide.id}
                    {...slideProps}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    {slideBody}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            <div className={styles.nav}>
              <button
                type="button"
                className={styles.circle}
                onClick={goBack}
                disabled={isFirst}
                aria-label="Previous screen"
              >
                <Image className={styles.icon} src="/images/intro/ui-arrow-left_white.svg" alt="" width={20} height={20} unoptimized />
              </button>

              <div className={styles.dots} aria-hidden="true">
                {INTRO_SLIDES.map((item, i) => (
                  <i key={item.id} className={i === index ? `${styles.dot} ${styles.dotOn}` : styles.dot} />
                ))}
              </div>

              {isLast ? (
                <button ref={primaryRef} type="button" className={styles.start} onClick={start}>
                  Start
                  <Image className={styles.startIcon} src="/images/intro/ui-arrow-start_black.svg" alt="" width={18} height={18} unoptimized />
                </button>
              ) : (
                <button
                  ref={primaryRef}
                  type="button"
                  className={`${styles.circle} ${styles.lime}`}
                  onClick={goNext}
                  aria-label="Next screen"
                >
                  <Image className={styles.icon} src="/images/intro/ui-arrow-right_black.svg" alt="" width={20} height={20} unoptimized />
                </button>
              )}
            </div>

            {isPopup ? (
              <label className={styles.remember}>
                <input
                  type="checkbox"
                  checked={dontShowAgain}
                  onChange={(event) => setDontShowAgain(event.target.checked)}
                />
                <span>Don&apos;t show this again</span>
              </label>
            ) : null}

            <p className={styles.srOnly} aria-live="polite">
              Screen {index + 1} of {INTRO_SLIDES.length}
            </p>
          </div>
        </motion.div>
  );

  return (
    <AnimatePresence>
      {visible && isPopup ? (
        // Desktop: the intro as a card over the dimmed page. Clicking the dim
        // area closes it, but only when the press also started there, so a
        // swipe released outside the card never does.
        <motion.div
          key="app-intro-popup"
          className={styles.backdrop}
          onPointerDown={(event) => {
            pressedBackdropRef.current = event.target === event.currentTarget;
          }}
          onClick={(event) => {
            if (pressedBackdropRef.current && event.target === event.currentTarget) close();
            pressedBackdropRef.current = false;
          }}
          {...fade}
        >
          {dialog}
        </motion.div>
      ) : null}
      {visible && !isPopup ? dialog : null}
    </AnimatePresence>
  );
}

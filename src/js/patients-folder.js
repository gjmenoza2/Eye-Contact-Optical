/**
 * Eye Contact Optical Clinic — Interactive Fanned Folder Stack (GSAP Flip)
 * Collapsed: Dark-slate folder with 5 patient portraits peeking in a fanned arc.
 * Hover: Gently fans & lifts cards upward with power3.out easing.
 * Click: Morphs via Flip.from() into a horizontal row of upright portrait cards
 *        with captions and a top-right × close button to collapse smoothly back.
 */

import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const REST_FAN = [
  { x: -84, y: -22, rotation: -15 },
  { x: -44, y: -38, rotation: -7.5 },
  { x: 0, y: -46, rotation: 0 },
  { x: 44, y: -38, rotation: 7.5 },
  { x: 84, y: -22, rotation: 15 }
];

const HOVER_FAN = [
  { x: -108, y: -46, rotation: -19 },
  { x: -56, y: -64, rotation: -9.5 },
  { x: 0, y: -74, rotation: 0 },
  { x: 56, y: -64, rotation: 9.5 },
  { x: 108, y: -46, rotation: 19 }
];

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initPatientsFolder() {
  const stage = document.getElementById("patients-folder-stage");
  const shell = document.getElementById("patients-folder-shell");
  const closeBtn = document.getElementById("patients-folder-close");
  if (!stage || !shell) return;

  const cards = Array.from(stage.querySelectorAll(".folder-patient-card"));
  const captions = Array.from(stage.querySelectorAll(".folder-patient-card .gallery-caption"));
  if (!cards.length) return;

  let isExpanded = false;
  let isAnimating = false;

  const applyFanPose = (poses, animate = true) => {
    cards.forEach((card, i) => {
      const pose = poses[i] || { x: 0, y: -32, rotation: 0 };
      if (!animate || prefersReducedMotion()) {
        gsap.set(card, { x: pose.x, y: pose.y, rotation: pose.rotation });
      } else {
        gsap.to(card, {
          x: pose.x,
          y: pose.y,
          rotation: pose.rotation,
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto"
        });
      }
    });
  };

  // Initialize exact resting fan via GSAP so Flip captures consistent transform state
  applyFanPose(REST_FAN, false);

  const expandFolder = () => {
    if (isExpanded || isAnimating) return;
    isAnimating = true;

    if (prefersReducedMotion()) {
      isExpanded = true;
      stage.classList.add("is-expanded");
      shell.setAttribute("aria-expanded", "true");
      shell.setAttribute("tabindex", "-1");
      gsap.set(cards, { clearProps: "transform" });
      gsap.set(captions, { opacity: 1, y: 0 });
      isAnimating = false;
      closeBtn?.focus();
      return;
    }

    gsap.killTweensOf(cards);
    const state = Flip.getState(cards);

    isExpanded = true;
    stage.classList.add("is-expanded");
    shell.setAttribute("aria-expanded", "true");
    shell.setAttribute("tabindex", "-1");
    gsap.set(cards, { clearProps: "transform" });
    gsap.set(captions, { opacity: 0, y: 8 });

    Flip.from(state, {
      duration: 0.68,
      ease: "power3.out",
      stagger: 0.04,
      absolute: true,
      nested: true,
      scale: true,
      onComplete: () => {
        gsap.to(captions, {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.035,
          ease: "power2.out"
        });
        isAnimating = false;
        closeBtn?.focus();
      }
    });
  };

  const collapseFolder = () => {
    if (!isExpanded || isAnimating) return;
    isAnimating = true;

    if (prefersReducedMotion()) {
      isExpanded = false;
      stage.classList.remove("is-expanded");
      shell.setAttribute("aria-expanded", "false");
      shell.setAttribute("tabindex", "0");
      applyFanPose(REST_FAN, false);
      isAnimating = false;
      shell.focus();
      return;
    }

    gsap.killTweensOf(cards);
    gsap.killTweensOf(captions);
    const state = Flip.getState(cards);

    isExpanded = false;
    stage.classList.remove("is-expanded");
    shell.setAttribute("aria-expanded", "false");
    shell.setAttribute("tabindex", "0");
    applyFanPose(REST_FAN, false);

    Flip.from(state, {
      duration: 0.62,
      ease: "power3.out",
      stagger: 0.03,
      absolute: true,
      nested: true,
      scale: true,
      onComplete: () => {
        isAnimating = false;
        shell.focus();
      }
    });
  };

  // Hover lift & fan spread when collapsed
  shell.addEventListener("pointerenter", (e) => {
    if (isExpanded || isAnimating || e.pointerType === "touch") return;
    applyFanPose(HOVER_FAN, true);
  });

  shell.addEventListener("pointerleave", (e) => {
    if (isExpanded || isAnimating || e.pointerType === "touch") return;
    applyFanPose(REST_FAN, true);
  });

  // Click or Enter/Space on collapsed folder expands
  shell.addEventListener("click", (e) => {
    if (isExpanded) return;
    e.preventDefault();
    expandFolder();
  });

  shell.addEventListener("keydown", (e) => {
    if (!isExpanded && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      expandFolder();
    }
  });

  // Top-right × close button collapses smoothly back into folder
  closeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    collapseFolder();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isExpanded) {
      collapseFolder();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPatientsFolder);
} else {
  initPatientsFolder();
}

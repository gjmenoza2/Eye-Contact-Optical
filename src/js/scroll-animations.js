/**
 * Eye Contact Optical Clinic — GSAP ScrollTrigger Ease-In Animations
 * Smooth scroll-triggered reveals (opacity: 0, y: 28 -> opacity: 1, y: 0)
 * with light stagger (0.08s) on card grids, once: true, and full
 * prefers-reduced-motion accessibility support.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function animateStandaloneReveals() {
  const elements = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!elements.length) return;

  if (prefersReducedMotion()) {
    gsap.set(elements, { opacity: 1, y: 0, clearProps: "transform" });
    return;
  }

  elements.forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true
        }
      }
    );
  });
}

function animateCardGroup(group) {
  if (!group || group.dataset.staggerBound === "true") return;
  const items = Array.from(group.children);
  if (!items.length) return;

  group.dataset.staggerBound = "true";

  if (prefersReducedMotion()) {
    gsap.set(items, { opacity: 1, y: 0, clearProps: "transform" });
    return;
  }

  gsap.fromTo(
    items,
    { opacity: 0, y: 28 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.08,
      clearProps: "transform",
      scrollTrigger: {
        trigger: group,
        start: "top 86%",
        once: true
      }
    }
  );
}

function initScrollAnimations() {
  animateStandaloneReveals();

  document.querySelectorAll("[data-reveal-group]").forEach((group) => {
    animateCardGroup(group);
  });

  // Bind staggered animation for dynamically rendered Verified Patient Reviews
  document.addEventListener("eco:reviews-rendered", () => {
    const reviewsGrid = document.getElementById("reviews-grid");
    if (reviewsGrid) {
      animateCardGroup(reviewsGrid);
      ScrollTrigger.refresh();
    }
  });

  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initScrollAnimations);
} else {
  initScrollAnimations();
}

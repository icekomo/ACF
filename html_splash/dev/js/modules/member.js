import { gsap } from "../gsap-setup.js";

export function initMember() {
/* ============================================
           Member area
============================================ */

    const page = document.body.dataset.page;
    if (!page) return;

    // Mark the current sidebar link for screen readers
    const current = document.querySelector(`#member-sidebar a[data-page="${page}"]`);
    if (current) {
        current.setAttribute("aria-current", "page");
        // On small screens the nav is a scrolling row: bring the current link into view
        current.scrollIntoView({ block: "nearest", inline: "center" });
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.from(".member-content > *", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
    });
}

import { gsap } from "../gsap-setup.js";

export function initHome() {
/* ============================================
           Home intro
============================================ */

    gsap.from("#home-text > *", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power2.out",
    });

    gsap.from("#home-image", {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: "power2.out",
    });
}

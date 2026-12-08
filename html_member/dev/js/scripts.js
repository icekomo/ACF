// Animations are off for now. To bring GSAP back, re-import
// initHome from "./modules/home.js" (it uses gsap-setup.js).
import { initMember, initMembership, initMemberPhoto, initVote, initBylaws, initFooter } from "./modules/member.js";

document.addEventListener("DOMContentLoaded", () => {
    initMember();
    initMembership();
    initMemberPhoto();
    initVote();
    initBylaws();
    initFooter();
});

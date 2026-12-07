// Animations are off for now. To bring GSAP back, re-import
// initHome from "./modules/home.js" (it uses gsap-setup.js).
import { initMember, initMembership, initMemberPhoto } from "./modules/member.js";

document.addEventListener("DOMContentLoaded", () => {
    initMember();
    initMembership();
    initMemberPhoto();
});

// Animations are off for now. To bring GSAP back, re-import
// initHome from "./modules/home.js" (it uses gsap-setup.js).
import { initMember, initMembership, initMemberPhoto, initVote, initBylaws, initShop, initShopSticky, initProduct, initFooter } from "./modules/member.js";
import { initSiteHeader } from "./modules/header.js";

document.addEventListener("DOMContentLoaded", () => {
    initSiteHeader();
    initMember();
    initMembership();
    initMemberPhoto();
    initVote();
    initBylaws();
    initShop();
    initShopSticky();
    initProduct();
    initFooter();
});

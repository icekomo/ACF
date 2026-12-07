import { initHome } from "./modules/home.js";
import { initMember } from "./modules/member.js";

document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector("#home")) initHome();
    initMember();
});

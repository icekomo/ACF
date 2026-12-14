// Site header: mobile burger opens the nav drawer. Clicking outside or pressing Esc closes it.
export function initSiteHeader() {
    const toggle = document.querySelector("[data-site-nav-toggle]");
    const menu = document.querySelector("[data-site-nav-menu]");
    if (!toggle || !menu) return;

    const setOpen = (open) => {
        menu.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    toggle.addEventListener("click", () => {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", (e) => {
        if (!menu.classList.contains("is-open")) return;
        if (menu.contains(e.target) || toggle.contains(e.target)) return;
        setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("is-open")) {
            setOpen(false);
            toggle.focus();
        }
    });

    // Close the drawer if the window grows to the desktop layout
    window.addEventListener("resize", () => {
        if (window.innerWidth >= 992 && menu.classList.contains("is-open")) setOpen(false);
    });
}

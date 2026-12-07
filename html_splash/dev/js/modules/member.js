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
        current.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
    }
}

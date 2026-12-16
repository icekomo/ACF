export function initMember() {
/* ============================================
           Member area
============================================ */

    const page = document.body.dataset.page;
    if (!page) return;

    // Mark the current sidebar link for screen readers
    const current = document.querySelector(`#member-sidebar a[data-page="${page}"]`);
    if (current) current.setAttribute("aria-current", "page");

    initMemberMenu(current);
}

/* ============================================
           Burger menu (below the lg breakpoint)
============================================ */
function initMemberMenu(current) {
    const sidebar = document.querySelector("#member-sidebar");
    const toggle = sidebar && sidebar.querySelector(".member-menu-toggle");
    if (!toggle) return;

    // Only collapse the menu once JS is here to open it again
    sidebar.classList.add("has-menu-js");

    const label = sidebar.querySelector(".member-menu-current");
    if (current && label) label.textContent = current.textContent.trim();

    const icon = toggle.querySelector("i");
    const text = toggle.querySelector(".visually-hidden");

    const setOpen = (open) => {
        sidebar.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        text.textContent = open ? "Close member menu" : "Open member menu";
    };

    toggle.addEventListener("click", () => setOpen(!sidebar.classList.contains("is-open")));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
            setOpen(false);
            toggle.focus();
        }
    });
}

/* ============================================
           Membership status (dashboard)
============================================ */
const DAY = 24 * 60 * 60 * 1000;

function parseDate(value) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function formatDate(date) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function initMembership() {
    const card = document.querySelector(".member-membership");
    if (!card || !card.dataset.start || !card.dataset.end) return;

    const start = parseDate(card.dataset.start);
    const end = parseDate(card.dataset.end);
    const windowDays = Number(card.dataset.renewWindow || 30);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysLeft = Math.round((end - today) / DAY);
    const total = Math.max(1, Math.round((end - start) / DAY));
    const used = Math.min(100, Math.max(0, ((total - Math.max(daysLeft, 0)) / total) * 100));

    const $ = (name) => card.querySelector(`[data-membership-${name}]`);
    const status = $("status");
    const days = $("days");
    const note = $("note");
    const renew = $("renew");

    $("dates").textContent = `${formatDate(start)} to ${formatDate(end)}`;
    $("bar").style.width = `${used}%`;

    let state = "active";
    if (daysLeft < 0) state = "expired";
    else if (daysLeft <= windowDays) state = "due";
    card.dataset.state = state;

    if (state === "expired") {
        status.className = "status status-expired";
        status.innerHTML = '<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>Expired';
        days.textContent = "Expired";
        note.textContent = `Your membership ended on ${formatDate(end)}. Renew to keep your member benefits.`;
    } else if (state === "due") {
        status.className = "status status-processing";
        status.innerHTML = '<i class="fa-solid fa-clock" aria-hidden="true"></i>Renew soon';
        days.textContent = daysLeft === 0 ? "Ends today" : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
        note.textContent = `Your membership ends on ${formatDate(end)}. Renew now so it doesn't lapse.`;
    } else {
        days.textContent = `${daysLeft} days left`;
        note.textContent = `Your membership is active until ${formatDate(end)}.`;
    }

    renew.hidden = state === "active";
}

/* ============================================
           Member photo
   Front end only for now: the photo is resized and kept in
   localStorage so it shows on every member page. Swap the
   save step for an upload to the server when there is one.
============================================ */
const PHOTO_KEY = "acf-member-photo";

function showPhoto(src) {
    document.querySelectorAll("[data-member-avatar] img").forEach((img) => {
        img.src = src;
        img.hidden = !src;
    });
}

function resizePhoto(file, size = 256) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                // Square crop from the centre
                const side = Math.min(img.width, img.height);
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = size;
                canvas
                    .getContext("2d")
                    .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
                resolve(canvas.toDataURL("image/jpeg", 0.85));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

export function initMemberPhoto() {
    let saved = null;
    try {
        saved = localStorage.getItem(PHOTO_KEY);
    // eslint-disable-next-line no-unused-vars
    } catch (e) {
        // Storage blocked: photos just won't persist
    }
    if (saved) showPhoto(saved);

    const usePhoto = (file, input) => {
        if (!file || !file.type.startsWith("image/")) return;
        const zone = input.closest("[data-member-dropzone]");
        const name = zone && zone.querySelector("[data-member-dropzone-name]");
        if (name) name.textContent = file.name;
        resizePhoto(file).then((src) => {
            showPhoto(src);
            try {
                localStorage.setItem(PHOTO_KEY, src);
            // eslint-disable-next-line no-unused-vars
            } catch (e) {
                // Storage full or blocked: keep the photo for this page only
            }
        });
    };

    document.querySelectorAll("[data-member-photo-input]").forEach((input) => {
        input.addEventListener("change", () => {
            // The file stays on the input so the form can send it once there is a backend
            usePhoto(input.files && input.files[0], input);
        });
    });

    // Drag and drop onto the Account details upload box
    document.querySelectorAll("[data-member-dropzone]").forEach((zone) => {
        const input = zone.querySelector("[data-member-photo-input]");
        ["dragenter", "dragover"].forEach((type) =>
            zone.addEventListener(type, (event) => {
                event.preventDefault();
                zone.classList.add("is-dragging");
            })
        );
        ["dragleave", "drop"].forEach((type) =>
            zone.addEventListener(type, () => zone.classList.remove("is-dragging"))
        );
        zone.addEventListener("drop", (event) => {
            event.preventDefault();
            usePhoto(event.dataTransfer.files[0], input);
        });
    });
}

/* ============================================
           Voting: echo the chosen nominee
============================================ */
export function initVote() {
    const select = document.querySelector("[data-vote-select]");
    const choice = document.querySelector("[data-vote-choice]");
    if (!select || !choice) return;

    const form = select.closest("form");
    select.addEventListener("change", () => {
        const option = select.options[select.selectedIndex];
        choice.textContent = option.text;
        form.toggleAttribute("data-selected", Boolean(select.value));
    });
}

/* ============================================
           By-laws: expand / collapse all
============================================ */
export function initBylaws() {
    const toggle = document.querySelector("[data-bylaw-toggle]");
    const filter = document.querySelector("[data-bylaw-filter]");
    const articles = [...document.querySelectorAll(".member-article")];
    const visible = () => articles.filter((a) => !a.closest(".member-bylaw-part").hidden);

    const sync = () => {
        if (!toggle) return;
        const shown = visible();
        toggle.textContent = shown.length && shown.every((a) => a.open) ? "Collapse all" : "Expand all";
    };

    if (toggle) {
        toggle.addEventListener("click", () => {
            const shown = visible();
            const open = !shown.every((a) => a.open);
            shown.forEach((a) => (a.open = open));
            sync();
        });
        articles.forEach((a) => a.addEventListener("toggle", sync));
    }

    if (!filter) return;
    const boxes = [...filter.querySelectorAll("[data-filter]")];
    const count = filter.querySelector("[data-bylaw-count]");
    const reset = filter.querySelector("[data-bylaw-reset]");

    // Message shown when every box is unticked
    const empty = document.createElement("p");
    empty.className = "member-bylaw-empty";
    empty.textContent = "No sections selected. Tick a section above to see its articles.";
    empty.hidden = true;
    filter.after(empty);

    const apply = () => {
        boxes.forEach((box) => {
            const section = document.getElementById(box.value);
            if (section) section.hidden = !box.checked;
        });
        const n = visible().length;
        count.textContent = `Showing ${n} ${n === 1 ? "article" : "articles"}`;
        reset.hidden = boxes.every((box) => box.checked);
        empty.hidden = n > 0;
        sync();
    };

    boxes.forEach((box) => box.addEventListener("change", apply));
    reset.addEventListener("click", () => {
        boxes.forEach((box) => (box.checked = true));
        apply();
    });
    filter.addEventListener("submit", (event) => event.preventDefault());
    apply();
}

/* ============================================
           Shop: filter products by category
============================================ */
export function initShop() {
    const tabs = document.querySelector("[data-shop-tabs]");
    const grid = document.querySelector("[data-shop-grid]");
    if (!tabs || !grid) return;

    const buttons = Array.from(tabs.querySelectorAll("[data-shop-filter]"));
    const products = Array.from(grid.querySelectorAll("[data-category]"));
    const count = tabs.querySelector("[data-shop-count]");

    const show = (category) => {
        let shown = 0;
        products.forEach((product) => {
            const match = category === "all" || product.dataset.category === category;
            product.hidden = !match;
            if (match) shown += 1;
        });
        buttons.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.shopFilter === category));
        });
        if (count) count.textContent = `Showing ${shown} ${shown === 1 ? "item" : "items"}`;
    };

    // Phones: the filters sit in a menu opened by [data-shop-menu-toggle]; [data-shop-menu-current] shows the pick
    const toggle = document.querySelector("[data-shop-menu-toggle]");
    const toolbar = document.querySelector("[data-shop-toolbar]");
    const current = toggle && toggle.querySelector("[data-shop-menu-current]");
    const setMenu = (open) => {
        if (!toggle || !toolbar) return;
        toolbar.classList.toggle("is-menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            show(button.dataset.shopFilter);
            if (current) {
                // The button's own words, without its icon or count
                current.textContent = Array.from(button.childNodes)
                    .filter((node) => node.nodeType === 3)
                    .map((node) => node.textContent)
                    .join("")
                    .trim();
            }
            setMenu(false);
        });
    });

    if (!toggle || !toolbar) return;
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("click", (event) => {
        if (!toolbar.classList.contains("is-menu-open") || toolbar.contains(event.target)) return;
        setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && toolbar.classList.contains("is-menu-open")) {
            setMenu(false);
            toggle.focus();
        }
    });
}

/* ============================================
           Public shop: filter bar sticks under the site header
============================================ */
export function initShopSticky() {
    const bar = document.querySelector("[data-shop-toolbar]");
    if (!bar) return;

    // Keep the bar's top offset equal to the sticky site header's height
    const header = document.querySelector("#site-header-wrap");
    // From 1281px the header keeps a bottom margin for the hanging logo: the bar sits below it and fills that gap
    const headerBottom = () => (header ? header.offsetHeight + (parseFloat(getComputedStyle(header).marginBottom) || 0) : 0);
    const setTop = () => {
        if (!header) return;
        const root = document.documentElement.style;
        root.setProperty("--site-header-h", `${headerBottom()}px`);
        root.setProperty("--site-header-gap", `${parseFloat(getComputedStyle(header).marginBottom) || 0}px`);
    };
    setTop();
    window.addEventListener("resize", setTop);
    window.addEventListener("load", setTop);

    // Add a soft shadow once the bar is stuck
    const check = () => {
        const top = headerBottom();
        bar.classList.toggle("is-stuck", bar.getBoundingClientRect().top <= top + 1 && window.scrollY > 0);
    };
    window.addEventListener("scroll", check, { passive: true });
    check();
}

/* ============================================
           Product details: gallery and quantity
============================================ */
export function initProduct() {
    const gallery = document.querySelector("[data-pdp-gallery]");
    if (gallery) {
        const main = gallery.querySelector("[data-pdp-main]");
        const thumbs = Array.from(gallery.querySelectorAll("[data-pdp-src]"));
        thumbs.forEach((thumb) => {
            thumb.addEventListener("click", () => {
                main.src = thumb.dataset.pdpSrc;
                main.alt = thumb.dataset.pdpAlt;
                thumbs.forEach((other) => other.setAttribute("aria-pressed", String(other === thumb)));
            });
        });
    }

    const form = document.querySelector("[data-qty]");
    if (!form) return;

    // Products with options (the sneaker): each color + logo pair is its own WooCommerce variation id
    if (form.dataset.variations) {
        const ids = JSON.parse(form.dataset.variations);
        const field = form.querySelector("[data-variation-id]");
        const pick = () => {
            const chosen = Array.from(form.querySelectorAll(".shop-options input:checked")).map((input) => input.value);
            const id = ids[chosen.join("-")];
            if (id) field.value = id;
        };
        form.querySelectorAll(".shop-options input").forEach((input) => input.addEventListener("change", pick));
        pick();
    }

    const input = form.querySelector("input[name='quantity']");
    const total = form.querySelector("[data-qty-total]");
    const price = parseFloat(form.dataset.qtyPrice);
    const min = Number(input.min) || 1;
    const max = Number(input.max) || 99;

    const clamp = (value) => Math.min(max, Math.max(min, Math.round(value) || min));
    const update = () => {
        if (total) total.textContent = `$${(price * clamp(input.value)).toFixed(2)}`;
    };

    form.querySelectorAll("[data-qty-step]").forEach((button) => {
        button.addEventListener("click", () => {
            input.value = clamp(Number(input.value) + Number(button.dataset.qtyStep));
            update();
        });
    });
    input.addEventListener("input", update);
    input.addEventListener("change", () => {
        input.value = clamp(Number(input.value));
        update();
    });
}

/* ============================================
           Footer: keep the copyright year current
============================================ */
export function initFooter() {
    document.querySelectorAll("[data-year]").forEach((el) => {
        el.textContent = String(new Date().getFullYear());
    });
}

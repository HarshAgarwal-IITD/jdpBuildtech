// Fill these in to switch on the contact links and the enquiry form.
// Leave a value empty ("") to hide it.
const CONTACT = {
  phone: "+91 89188 35828",     // e.g. "+91 98765 43210"
  whatsapp: "918918835828",  // country code and number, digits only, e.g. "919876543210"
  email: "harshagarwal91016@gmail.com",     // e.g. "info@jdpbuildtech.com"
};

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

$("#year").textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = $(".menu-btn");
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") !== "true";
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "Close" : "Menu";
});

// Shutters: some open when the page loads; click any to open or close it.
const wins = [...document.querySelectorAll(".win")];
wins.forEach((w) => w.addEventListener("click", () => w.classList.toggle("open")));
(wins.length > 3 ? [4, 0, 5, 2] : [0, 2, 1]).forEach((n, i) =>
  setTimeout(() => wins[n]?.classList.add("open"), 500 + i * 260));

// Contact links (contact page and footer)
const links = [];
if (CONTACT.phone) links.push(["tel:" + CONTACT.phone.replace(/[^\d+]/g, ""), "Call " + CONTACT.phone]);
if (CONTACT.whatsapp) links.push(["https://wa.me/" + CONTACT.whatsapp, "Message us on WhatsApp"]);
if (CONTACT.email) links.push(["mailto:" + CONTACT.email, CONTACT.email]);
document.querySelectorAll(".reach").forEach((ul) => {
  ul.hidden = !links.length;
  links.forEach(([href, text]) => ul.append(el("li", {}, el("a", { href, textContent: text }))));
});

// Enquiry form: opens WhatsApp (or the visitor's email app) with the message written out.
const form = $("#enquiry");
if (form && (CONTACT.whatsapp || CONTACT.email)) {
  form.hidden = false;
  const about = new URLSearchParams(location.search).get("project");
  if (about) {
    form.topic.value = "Buy a property";
    form.message.value = `I'd like to know more about ${about}.`;
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const text = `Hello JDP Buildtech, this is ${d.get("name")}.\nI want to: ${d.get("topic")}\n\n${d.get("message")}`;
    if (CONTACT.whatsapp) {
      window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      $("#form-note").textContent = "Your enquiry is ready in WhatsApp. Press send there to reach us.";
    } else {
      location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Website enquiry")}&body=${encodeURIComponent(text)}`;
      $("#form-note").textContent = "Your enquiry is ready in your email app. Press send there to reach us.";
    }
  });
}

// Projects, from projects.js
if (typeof PROJECTS !== "undefined") {
  const card = (p) =>
    el("a", { className: "project-card", href: "project.html?id=" + encodeURIComponent(p.id) },
      p.photos?.length ? el("img", { src: p.photos[0], alt: "", loading: "lazy" }) : el("div", { className: "no-photo" }),
      el("h3", { textContent: p.name }),
      el("p", { textContent: `${p.type}, ${p.location}` }),
      el("p", { className: "status", textContent: p.status }));

  document.querySelectorAll("[data-projects]").forEach((grid) => {
    const max = grid.dataset.projects === "all" ? Infinity : +grid.dataset.projects;
    const show = (list) => grid.replaceChildren(...list.slice(0, max).map(card));
    show(PROJECTS);
    if (!PROJECTS.length) return;
    if ($("#home-projects")) $("#home-projects").hidden = false;
    if ($("#no-projects")) $("#no-projects").hidden = true;

    const statuses = [...new Set(PROJECTS.map((p) => p.status))];
    const filters = $("#filters");
    if (filters && statuses.length > 1) {
      filters.hidden = false;
      ["All", ...statuses].forEach((s) => {
        const b = el("button", { type: "button", textContent: s });
        b.setAttribute("aria-pressed", s === "All");
        b.addEventListener("click", () => {
          [...filters.children].forEach((x) => x.setAttribute("aria-pressed", x === b));
          show(s === "All" ? PROJECTS : PROJECTS.filter((p) => p.status === s));
        });
        filters.append(b);
      });
    }
  });

  const box = $("#project");
  const p = box && PROJECTS.find((x) => x.id === new URLSearchParams(location.search).get("id"));
  if (p) {
    document.title = p.name + " | JDP Buildtech";
    const facts = { Status: p.status, Type: p.type, Location: p.location, "RERA registration": p.rera, ...p.details };
    const photos = p.photos || [];
    box.replaceChildren(
      el("p", {}, el("a", { className: "text-link", href: "projects.html", textContent: "All projects" })),
      el("h1", { textContent: p.name }),
      ...(photos[0] ? [el("img", { className: "cover", src: photos[0], alt: p.name })] : []),
      el("div", { className: "project-body" },
        el("div", { className: "prose" }, ...p.description.map((t) => el("p", { textContent: t }))),
        el("dl", {}, ...Object.entries(facts).filter(([, v]) => v).map(([k, v]) =>
          el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))))),
      ...(photos.length > 1 ? [el("div", { className: "gallery" }, ...photos.slice(1).map((src, i) =>
        el("img", { src, alt: `${p.name}, photo ${i + 2}`, loading: "lazy" })))] : []));
    const cta = $(".cta .btn");
    cta.href = "contact.html?project=" + encodeURIComponent(p.name);
  } else if (box) {
    $(".cta").hidden = true;
  }
}

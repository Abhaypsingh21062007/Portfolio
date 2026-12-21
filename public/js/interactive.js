"use strict";

const dock = document.querySelector(".dock");
const menuToggle = document.getElementById("menu-toggle");
const destinations = [...dock.querySelectorAll("a")];
const sections = destinations.map(link => document.querySelector(link.hash));

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.onclick = () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
};
document.addEventListener("click", event => {
  if (!dock.contains(event.target) || event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuToggle.focus();
  }
});
dock.addEventListener("focusout", event => {
  if (event.relatedTarget && !dock.contains(event.relatedTarget)) closeMenu();
});

let scheduled = false;
function markSection() {
  scheduled = false;
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const index = bottom ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .25);
  destinations.forEach((link, i) => {
    if (i === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", () => {
  if (!scheduled) requestAnimationFrame(markSection);
  scheduled = true;
}, { passive: true });
window.addEventListener("resize", markSection);
markSection();

const scene = document.querySelector(".scene");
const cube = scene.querySelector(".cube");
const groups = [...document.querySelectorAll("#skill-list details")];
const faces = [[0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
let selected = -1;
let dragStart = null;
let dragged = false;

function rotateCube(offset = 0) {
  const [pitch, yaw] = faces[selected] || [0, 0];
  cube.style.transform = 'rotateX(-16deg) rotateY(' + (-26 + offset) +
    'deg) rotateX(' + pitch + 'deg) rotateY(' + yaw + 'deg)';
}
function selectSkill(index) {
  selected = index;
  groups.forEach((group, i) => { group.open = i === index; });
  rotateCube();
  const title = groups[index]?.querySelector("summary").textContent || "Explore skills";
  scene.setAttribute("aria-label", title + ". Drag, click or use arrow keys to change skill.");
}
function stepSkill(direction) {
  const start = selected < 0 && direction < 0 ? 0 : selected;
  selectSkill((start + direction + groups.length) % groups.length);
}
groups.forEach((group, i) => {
  group.addEventListener("toggle", () => {
    if (group.open && selected !== i) selectSkill(i);
    else if (!group.open && selected === i) selectSkill(-1);
  });
});
scene.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragStart = event.clientX;
  dragged = false;
  scene.setPointerCapture(event.pointerId);
});
scene.addEventListener("pointermove", event => {
  if (!event.isPrimary || dragStart === null) return;
  const dx = event.clientX - dragStart;
  if (Math.abs(dx) > 6) dragged = true;
  if (dragged) rotateCube(Math.max(-85, Math.min(85, dx)));
});
scene.addEventListener("pointerup", event => {
  if (!event.isPrimary || dragStart === null) return;
  const dx = event.clientX - dragStart;
  dragStart = null;
  if (Math.abs(dx) > 22) {
    dragged = true;
    stepSkill(dx < 0 ? 1 : -1);
  } else rotateCube();
});
scene.addEventListener("pointercancel", () => { dragStart = null; rotateCube(); });
scene.onclick = event => { if (!dragged || !event.detail) stepSkill(1); };
scene.onkeydown = event => {
  if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    stepSkill(event.key === "ArrowLeft" ? -1 : 1);
  }
};

const form = document.querySelector(".message-form");
const statusLine = form.querySelector('[role="status"]');
const whatsapp = form.querySelector("#whatsapp");
const submit = form.querySelector("#direct-message");
let hosted = false;
if (location.protocol === "https:" || location.port === "3000") {
  fetch(form.action, { signal: AbortSignal.timeout(5000) })
    .then(response => response.ok ? response.json() : null)
    .then(config => {
      if (!config?.enabled) return;
      hosted = true;
      submit.textContent = "Send via website";
    }).catch(() => {});
}
const fields = form.elements;
let pendingId;
submit.textContent = "Open email draft";
form.addEventListener("input", event => {
  event.target.setCustomValidity("");
  pendingId = undefined;
  statusLine.textContent = "";
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) {
    data[key] = data[key].trim();
    if (!data[key]) {
      fields.namedItem(key).setCustomValidity("Please enter a value.");
      form.reportValidity();
      return;
    }
  }
  const recipient = profile.phone.replace(/\D/g, "");
  if (event.submitter !== submit && recipient) {
    const message = `Hi Abhay, I found your portfolio.\n\nName: ${data.name}\nEmail: ${data.email}\n\n${data.message}`;
    const chat = "https://wa.me/" + recipient + "?text=" + encodeURIComponent(message);
    const retry = externalLink("Open WhatsApp", chat, "case-link");
    retry.target = "_blank";
    retry.rel = "noopener noreferrer";
    statusLine.replaceChildren("If the chat didn't open, ", retry, " and tap Send.");
    window.open(chat, "_blank", "noopener,noreferrer");
    return;
  }
  const subject = encodeURIComponent("Portfolio enquiry from " + data.name);
  const body = encodeURIComponent(data.message + "\n\n" + data.name + "\n" + data.email);
  const draft = "mailto:" + profile.email + "?subject=" + subject + "&body=" + body;
  if (!hosted) {
    statusLine.textContent = "Send the draft in your email app, or email " + profile.email + " directly.";
    location.href = draft;
    return;
  }
  pendingId ||= crypto.randomUUID();
  submit.disabled = true;
  whatsapp.disabled = true;
  const inputs = form.querySelectorAll("input, textarea");
  inputs.forEach(input => { input.readOnly = true; });
  statusLine.textContent = "Sending…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ ...data, id: pendingId }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok || !(await response.json()).saved) throw new Error();
    statusLine.textContent = "Thanks, " + data.name + ". Your message has been received.";
    form.reset();
    pendingId = undefined;
  } catch {
    const fallback = element("a", "case-link", "Open an email draft");
    fallback.href = draft;
    statusLine.replaceChildren("Delivery unconfirmed. Retry or ", fallback);
  } finally {
    inputs.forEach(input => { input.readOnly = false; });
    submit.disabled = false;
    whatsapp.disabled = false;
  }
});

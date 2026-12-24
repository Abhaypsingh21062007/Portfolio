"use strict";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function projectNumber(index) {
  return String(index + 1).padStart(2, "0");
}

function externalLink(label, href, className) {
  try {
    const url = new URL(href);
    if (!["https:", "http:"].includes(url.protocol)) return null;
    const link = element("a", className, label);
    link.href = url.href;
    return link;
  } catch {
    return null;
  }
}

function populateProfile() {
  document.title = `${profile.name} — Portfolio`;
  for (const node of document.querySelectorAll("[data-profile]")) {
    node.textContent = profile[node.dataset.profile];
  }
  document.querySelector(".profile-name").replaceChildren(
    ...profile.nameLines.map(line => element("span", "", line)),
  );
  const emailLink = document.querySelector("#email-link");
  const contactMessage = document.querySelector("#contact-message");
  if (profile.email) {
    emailLink.href = `mailto:${profile.email}`;
    emailLink.firstElementChild.textContent = profile.email;
    emailLink.hidden = false;
    contactMessage.textContent = "Have a project in mind? Tell me a bit about it.";
  }
  if (profile.phone) {
    const phoneLink = document.querySelector("#phone-link");
    phoneLink.href = "tel:" + profile.phone.replace(/\s/g, "");
    phoneLink.textContent = profile.phone;
    phoneLink.hidden = false;
  }
  const socials = document.querySelector("#socials");
  for (const { label, url, icon } of profile.socials) {
    const link = externalLink(label, url);
    if (!link) continue;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (icon) {
      const image = document.createElement("img");
      image.src = icon;
      image.alt = label;
      image.width = 30;
      image.height = 30;
      link.title = label;
      link.classList.add("social-icon");
      link.replaceChildren(image);
    }
    socials.append(link);
  }
  if (socials.childElementCount && !profile.email) contactMessage.hidden = true;
  if (!profile.isDemo) document.querySelector("#site-credit").textContent = profile.name;
}

function fitHeroTitle() {
  const title = document.querySelector(".hero-title");
  const text = title.firstElementChild;
  const resize = () => title.style.setProperty("--title-scale", title.clientWidth / text.offsetWidth);
  resize();
  new ResizeObserver(resize).observe(title);
  document.fonts.ready.then(resize);
}

function drawStamp() {
  const ring = document.querySelector(".stamp-ring");
  const label = [..."ABHAY PRATAP SINGH  •  PORTFOLIO  •  "];
  ring.replaceChildren(...label.map((letter, index) => {
    const node = element("span", "", letter);
    node.style.setProperty("--angle", `${index * 360 / label.length}deg`);
    return node;
  }));
}

function createCover(project) {
  const cover = element("span", `project-cover ${project.theme ?? ""}`);
  if (project.image) {
    const image = element("img", "custom-cover");
    image.src = project.image;
    image.alt = project.imageAlt ?? "";
    image.loading = "lazy";
    cover.classList.add("custom-project");
    cover.append(image);
    return cover;
  }
  cover.setAttribute("aria-hidden", "true");
  cover.append(
    element("span", "cover-art"),
    element("span", "cover-topline", project.title),
    element("span", "cover-name", project.coverTitle ?? project.title),
    element("span", "cover-rule"),
  );
  return cover;
}

function createProjectMeta(project, index) {
  const number = element("span", "project-number", projectNumber(index));
  number.setAttribute("aria-hidden", "true");
  const text = element("span");
  text.append(
    element("span", "project-name", project.title),
    element("span", "project-type", project.category),
  );
  const arrow = element("span", "project-arrow");
  arrow.setAttribute("aria-hidden", "true");
  return [number, text, arrow];
}

const dialog = document.querySelector("#project-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogKicker = document.querySelector("#dialog-kicker");
const dialogBody = document.querySelector("#dialog-body");
const closeButton = dialog.querySelector(".close-button");

function showDialog(title, kicker, ...contents) {
  dialogTitle.textContent = title;
  dialogKicker.textContent = kicker;
  dialogBody.replaceChildren(...contents);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  closeButton.focus();
}

function openProject(project, index, fromIndex = false) {
  const cover = createCover(project);
  cover.classList.add("dialog-visual");
  const copy = element("div", "dialog-body-copy");
  if (project.scope) copy.append(element("p", "eyebrow case-scope", project.scope));
  if (project.summary) copy.append(element("p", "", project.summary));
  if (project.approach) copy.append(element("p", "", project.approach));
  const link = externalLink("Visit project ↗", project.url, "arrow-link case-link");
  if (link) copy.append(link);
  if (project.source) copy.append(externalLink("View source on GitHub ↗", project.source, "arrow-link case-link"));
  if (fromIndex) {
    const back = element("button", "arrow-link case-link", "← Project index");
    back.type = "button";
    back.addEventListener("click", openIndex);
    copy.append(back);
  }
  const label = profile.isDemo ? "Concept project" : project.category;
  showDialog(project.title, `${projectNumber(index)} / ${label}`, cover, copy);
}

function openIndex() {
  const list = element("ol", "index-list");
  projects.forEach((project, index) => {
    const button = element("button");
    button.type = "button";
    button.append(...createProjectMeta(project, index));
    button.addEventListener("click", () => openProject(project, index, true));
    const item = element("li");
    item.append(button);
    list.append(item);
  });
  showDialog("Project Index", "Selected work", list);
}

const projectGrid = document.querySelector("#projects");
const indexButton = document.querySelector("#open-index");

projects.forEach((project, index) => {
  const card = element("button", "project");
  if (project.id) card.id = project.id;
  card.type = "button";
  card.setAttribute("aria-haspopup", "dialog");
  if (project.id === "gurvista" || project.id === "kisaan" || project.id === "amazon-clone") {
    const cover = element("span", "market-cover");
    const title = element("span", "market-title", project.title);
    if (project.id === "amazon-clone") {
      title.prepend(element("span", "first-project", "My first project"));
      cover.style.setProperty("--storefront", 'url("' + new URL(project.image, document.baseURI).href + '")');
    }
    cover.append(title);
    const caption = element("span", "market-caption");
    const number = element("span", "project-number", projectNumber(index));
    number.setAttribute("aria-hidden", "true");
    caption.append(number, element("span", "", project.category), element("span", "market-action", "View project"));
    card.append(cover, caption);
  } else {
    const meta = element("span", "project-meta");
    meta.append(...createProjectMeta(project, index));
    card.append(createCover(project), meta);
  }
  card.addEventListener("click", () => openProject(project, index));
  projectGrid.append(card);
});

const featuredButton = document.querySelector(".stamp");
const featuredProject = projects[0];
if (featuredProject) {
  featuredButton.querySelector("strong").textContent = featuredProject.title;
  featuredButton.setAttribute("aria-label", "View selected work: " + featuredProject.title);
  featuredButton.addEventListener("click", () => openProject(featuredProject, 0));
} else {
  featuredButton.hidden = true;
}

indexButton.addEventListener("click", openIndex);
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) dialog.close();
});

populateProfile();
fitHeroTitle();
drawStamp();

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("scroll-reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll(".section-heading, .technical-skills, .experience, .achievements, .education, .project, .contact > div").forEach(node => {
    observer.observe(node);
  });
}

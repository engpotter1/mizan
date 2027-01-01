// Wires the page's own controls to the page object, and exports it for site.js and
// site-actions.js. Loaded as a module, so the same module instance serves the buttons,
// the actions and the assistant.
import { App } from "./contract.js";
import { MIZAN_FACTS } from "./mizan-facts.js";

export { App };

/**
 * Fill the parts of the page that come from MIZAN_FACTS, so the page, the bridge and the
 * agent card say the same thing.
 */
function renderFacts() {
  const groups = document.querySelector("#clause-groups");
  if (groups) {
    groups.replaceChildren();
    for (const group of MIZAN_FACTS.clauseGroups) {
      const item = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = group.name;
      item.append(name, document.createTextNode(`: ${group.what}`));
      groups.append(item);
    }
  }
  const limits = document.querySelector("#limits");
  if (limits) {
    limits.replaceChildren();
    for (const limit of MIZAN_FACTS.limits) {
      const item = document.createElement("li");
      item.textContent = limit;
      limits.append(item);
    }
  }
  const tagline = document.querySelector("#tagline");
  if (tagline) {
    tagline.textContent = MIZAN_FACTS.tagline;
  }
}

/**
 * Connect the buttons, the textarea and the assistant link.
 */
function wire() {
  const textarea = document.querySelector("#contract-text");
  const notice = document.querySelector("#contract-notice");
  const count = document.querySelector("#contract-count");

  const say = (message, isError) => {
    if (!notice) {
      return;
    }
    notice.textContent = message;
    notice.classList.toggle("is-error", Boolean(isError));
  };

  const apply = (value, source) => {
    const result = App.page.setContract(value, source);
    if (!result.ok) {
      say(result.reason, true);
      return result;
    }
    say(
      source === "sample"
        ? "The demonstration contract is on the page. Ask the assistant below to review it."
        : `Contract on the page: ${result.chars.toLocaleString("en-US")} characters. Ask the assistant below to review it.`,
      false,
    );
    return result;
  };

  if (count) {
    count.textContent = "Nothing on the page yet.";
  }

  document.querySelector("#load-sample")?.addEventListener("click", () => {
    App.page.loadSample();
    if (textarea) {
      textarea.value = App.page.getState().contract.text;
    }
    say("The demonstration contract is on the page. Ask the assistant below to review it.", false);
    document.querySelector("#findings-summary")?.scrollIntoView({ block: "center", behavior: "smooth" });
  });

  document.querySelector("#load-example")?.addEventListener("click", () => {
    App.page.loadExample();
    if (textarea) {
      textarea.value = App.page.getState().contract.text;
    }
    say("Showing the example review of the demonstration contract.", false);
  });

  document.querySelector("#use-contract")?.addEventListener("click", () => {
    apply(textarea ? textarea.value : "", "pasted");
  });

  let timer = null;
  textarea?.addEventListener("input", () => {
    if (count) {
      count.textContent = `${textarea.value.length.toLocaleString("en-US")} characters typed.`;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      const value = textarea.value;
      if (value.trim().length >= 200) {
        App.page.setContract(value, "pasted");
        say(`Contract on the page: ${value.length.toLocaleString("en-US")} characters.`, false);
      }
    }, 800);
  });

  document.querySelector("#clear-page")?.addEventListener("click", () => {
    const check = App.page.checkClear();
    if (!check.ok) {
      say(check.reason, true);
      return;
    }
    if (!window.confirm(`Remove the contract and its ${check.findings} finding(s) from this page? Nothing is stored, so this cannot be undone.`)) {
      return;
    }
    App.page.clearContract();
    if (textarea) {
      textarea.value = "";
    }
    say("The contract and its findings are gone from this page.", false);
  });

  document.querySelector("#ask-assistant")?.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelector("#assistant")?.scrollIntoView({ block: "start", behavior: "smooth" });
    setTimeout(() => document.querySelector("#ns-input")?.focus(), 400);
  });
}

/**
 * The opening beat: a wordmark and a rule that draws itself, then the page. It never
 * waits on anything, it leaves on its own after about a second, and it does not exist at
 * all when the visitor asks for reduced motion.
 */
function intro() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    return;
  }
  const overlay = document.createElement("div");
  overlay.id = "mz-intro";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML =
    '<div class="mz-word"><span class="mz-ar" lang="ar" dir="rtl">ميزان</span>'
    + '<span class="mz-en">Mizan</span><div class="mz-rule"></div>'
    + '<div class="mz-sub">Five agents argue. One rules.</div></div>';
  document.body.append(overlay);
  const leave = () => {
    overlay.classList.add("mz-out");
    window.setTimeout(() => overlay.remove(), 500);
  };
  window.setTimeout(leave, 900);
  window.addEventListener("pointerdown", leave, { once: true });
  window.addEventListener("keydown", leave, { once: true });
}

/**
 * The background: the ruled paper of a contract, a slow scan down the page, and the
 * clause numbers the review works on. Pure CSS transforms, no canvas, no library.
 */
function background() {
  const layer = document.createElement("div");
  layer.className = "bg-clauses";
  layer.setAttribute("aria-hidden", "true");
  const scan = document.createElement("div");
  scan.className = "scan";
  layer.append(scan);
  const clauses = ["2.2", "3.3", "5.2", "8.1", "10.1"];
  clauses.forEach((label, index) => {
    const mark = document.createElement("span");
    mark.className = "clause-num";
    mark.textContent = label;
    mark.style.left = `${6 + index * 21}%`;
    mark.style.top = `${12 + ((index * 17) % 62)}%`;
    mark.style.animationDelay = `${index * -3.4}s`;
    layer.append(mark);
  });
  document.body.prepend(layer);
}

/**
 * Bring sections and finding cards in as they arrive, and keep watching for cards the
 * page draws later, such as a review recorded by the assistant.
 */
function reveal() {
  const targets = document.querySelectorAll(
    ".hero h1, .hero .lede, .hero-actions, .panel, .agent-flow li, .judge-line, .how-columns, .assistant, .for-agents",
  );
  targets.forEach((element, index) => {
    if (!element.hasAttribute("data-reveal")) {
      element.setAttribute("data-reveal", "");
      element.style.setProperty("--i", String(index % 5));
    }
  });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    document.querySelectorAll("[data-reveal]").forEach((element) => element.classList.add("is-in"));
    return;
  }
  const show = (element) => element.classList.add("is-in");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        show(entry.target);
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  const watch = () => {
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((element) => observer.observe(element));
  };
  watch();
  new MutationObserver(watch).observe(document.querySelector("#findings-list") || document.body, {
    childList: true,
    subtree: true,
  });
}

if (typeof document !== "undefined") {
  intro();
  background();
  renderFacts();
  wire();
  if (new URLSearchParams(window.location.search).has("example")) {
    App.page.loadExample();
    const textarea = document.querySelector("#contract-text");
    if (textarea) {
      textarea.value = App.page.getState().contract.text;
    }
  }
  App.page.render();
  reveal();
}

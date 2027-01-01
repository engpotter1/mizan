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

if (typeof document !== "undefined") {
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
}

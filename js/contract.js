// The Mizan page: the contract text a visitor pastes, the findings the agents produce,
// and the page's own rendering. site-actions.js and site.js call this one object, so the
// page's buttons and the assistant follow the same rules.
import { SAMPLE_CONTRACT, EXAMPLE_FINDINGS } from "./sample-contract.js";

const MAX_CHARS = 20000;
const MIN_CONTRACT_CHARS = 200;
const MAX_FINDINGS = 12;
const MIN_QUOTE_CHARS = 25;
const SEVERITIES = ["high", "medium", "low"];

/**
 * Collapse the differences a copy-paste introduces, so a quoted clause can be checked
 * against the contract the visitor pasted.
 *
 * :param value: Any text.
 * :return: The text with curly quotes and dashes flattened and whitespace collapsed.
 */
function normalise(value) {
  return String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Holds the contract under review and the findings recorded for it.
 *
 * Every finding carries a clause quote, and this class refuses any quote that does not
 * appear in the contract the visitor pasted. That check is the whole grounding story:
 * a model can propose a finding, but only a finding anchored in the text reaches the page.
 */
export class ContractPage {
  constructor() {
    this.text = "";
    this.source = "";
    this.version = 0;
    this.findings = [];
    this.rejected = [];
    this.example = false;
  }

  /**
   * Read the page as plain data. The assistant calls this before it answers.
   *
   * :return: The contract text, the findings, the review summary and the site's limits.
   */
  getState() {
    return {
      site: "Mizan",
      contract: {
        present: this.text.length > 0,
        chars: this.text.length,
        source: this.source || "none",
        version: this.version,
        text: this.text,
      },
      findings: this.findings.map((finding) => ({ ...finding })),
      rejected: this.rejected.map((item) => ({ ...item })),
      review: ContractPage.summarise(this.findings),
      example: this.example,
      limits: {
        maxChars: MAX_CHARS,
        minContractChars: MIN_CONTRACT_CHARS,
        maxFindings: MAX_FINDINGS,
        minQuoteChars: MIN_QUOTE_CHARS,
        severities: SEVERITIES.slice(),
      },
      notes: {
        disclaimer:
          "Mizan explains contract language and points at clauses that carry money. It is not a lawyer and gives no legal advice.",
        cannotDo: [
          "It does not read PDF or Word files: paste the text instead.",
          "It does not check the law of a particular country or court.",
          "It does not store, send or share the contract anywhere: everything stays in this tab.",
          "It does not sign, send or negotiate anything for the visitor.",
        ],
        contact: "engpotter1@gmail.com",
      },
    };
  }

  /**
   * Count the findings by severity and collect the money lines.
   *
   * :param findings: The accepted findings.
   * :return: The counts and the money-at-risk lines.
   */
  static summarise(findings) {
    const counts = { high: 0, medium: 0, low: 0 };
    for (const finding of findings) {
      if (Object.hasOwn(counts, finding.severity)) {
        counts[finding.severity] += 1;
      }
    }
    return {
      count: findings.length,
      high: counts.high,
      medium: counts.medium,
      low: counts.low,
      moneyLines: findings
        .filter((finding) => finding.money_at_risk && finding.money_at_risk !== "not stated")
        .map((finding) => `${finding.clause_label}: ${finding.money_at_risk}`),
    };
  }

  /**
   * Put a contract on the page, from a paste or from the sample button.
   *
   * :param text: The contract text.
   * :param source: Where it came from: "pasted" or "sample".
   * :return: {ok: true, version, chars}, or {ok: false, reason, field}.
   */
  setContract(text, source) {
    const value = String(text || "");
    if (value.trim().length < MIN_CONTRACT_CHARS) {
      return {
        ok: false,
        reason: `Paste at least ${MIN_CONTRACT_CHARS} characters of contract text. Mizan needs the clause wording to quote it back to you.`,
        field: "contract",
      };
    }
    if (value.length > MAX_CHARS) {
      return {
        ok: false,
        reason: `That contract is ${value.length} characters. The limit is ${MAX_CHARS}. Paste the section you want reviewed.`,
        field: "contract",
      };
    }
    this.text = value;
    this.source = source === "sample" ? "sample" : "pasted";
    this.example = false;
    this.findings = [];
    this.rejected = [];
    this.version += 1;
    this.render();
    return { ok: true, version: this.version, chars: this.text.length };
  }

  /**
   * Load the demonstration contract. This is a write: the visitor can undo it by pasting
   * their own text.
   *
   * :return: {ok: true, version, chars, source}.
   */
  loadSample() {
    return { ...this.setContract(SAMPLE_CONTRACT, "sample"), source: "sample" };
  }

  /**
   * Put the demonstration contract and its hand-written example review on the page, so a
   * visitor without a model key can see the layout. The findings go through the same
   * quote check as a live review.
   *
   * :return: The receipt from recordFindings, with the example flag set.
   */
  loadExample() {
    const loaded = this.setContract(SAMPLE_CONTRACT, "sample");
    if (!loaded.ok) {
      return loaded;
    }
    const recorded = this.recordFindings(EXAMPLE_FINDINGS.map((finding) => ({ ...finding })));
    this.example = true;
    this.render();
    return { ...recorded, example: true };
  }

  /**
   * Record the findings the agents agreed on. Each finding is checked against the
   * contract text first; a quote that is not in the contract is refused and reported
   * back, so an invented clause never reaches the page.
   *
   * :param findings: The proposed findings.
   * :return: {ok, accepted, rejected, review, version} or {ok: false, reason}.
   */
  recordFindings(findings) {
    if (!this.text) {
      return {
        ok: false,
        reason: "There is no contract on the page yet. Ask the visitor to paste one, or offer website_load_sample_contract for the demonstration contract.",
        field: "contract",
      };
    }
    if (!Array.isArray(findings) || findings.length === 0) {
      return { ok: false, reason: "Send at least one finding.", field: "findings" };
    }
    if (findings.length > MAX_FINDINGS) {
      return {
        ok: false,
        reason: `Send at most ${MAX_FINDINGS} findings in one call. Rank them and send the ones that matter.`,
        field: "findings",
      };
    }
    const contract = normalise(this.text);
    const accepted = [];
    const rejected = [];
    for (const item of findings) {
      const check = ContractPage.checkFinding(item, contract);
      if (check.ok) {
        accepted.push(check.finding);
      } else {
        rejected.push({ clause_label: String(item?.clause_label || "").slice(0, 80), reason: check.reason });
      }
    }
    if (accepted.length === 0) {
      return {
        ok: false,
        reason:
          "Every finding was refused: the clause quotes are not in the contract on the page. Copy the clause wording exactly from website_get_contract and send it again.",
        field: "findings",
        rejected,
      };
    }
    accepted.sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
    this.findings = accepted;
    this.rejected = rejected.slice(0, MAX_FINDINGS);
    this.version += 1;
    this.render();
    return {
      ok: true,
      accepted,
      rejected: this.rejected,
      review: ContractPage.summarise(accepted),
      version: this.version,
    };
  }

  /**
   * Check one proposed finding: the fields, the severity, and the quote against the
   * contract text.
   *
   * :param item: The proposed finding.
   * :param contract: The normalised contract text.
   * :return: {ok: true, finding} or {ok: false, reason}.
   */
  static checkFinding(item, contract) {
    if (!item || typeof item !== "object") {
      return { ok: false, reason: "A finding must be an object." };
    }
    const fields = ["clause_label", "clause_quote", "finding", "money_at_risk", "counter_argument", "suggested_wording"];
    for (const field of fields) {
      if (typeof item[field] !== "string" || item[field].trim() === "") {
        return { ok: false, reason: `Missing ${field}.` };
      }
    }
    const severity = String(item.severity || "").toLowerCase();
    if (!SEVERITIES.includes(severity)) {
      return { ok: false, reason: `severity must be one of ${SEVERITIES.join(", ")}.` };
    }
    const quote = item.clause_quote.trim();
    if (quote.length < MIN_QUOTE_CHARS) {
      return { ok: false, reason: `The clause quote is ${quote.length} characters. Quote at least ${MIN_QUOTE_CHARS} characters of the clause itself.` };
    }
    if (quote.length > 1200) {
      return { ok: false, reason: "The clause quote is over 1200 characters. Quote the clause itself, not the whole contract." };
    }
    if (!contract.includes(normalise(quote))) {
      return { ok: false, reason: "That quote is not in the contract on the page. Copy the clause wording exactly from website_get_contract." };
    }
    return {
      ok: true,
      finding: {
        clause_label: item.clause_label.trim().slice(0, 80),
        clause_quote: quote,
        finding: item.finding.trim().slice(0, 900),
        money_at_risk: item.money_at_risk.trim().slice(0, 240),
        severity,
        counter_argument: item.counter_argument.trim().slice(0, 900),
        suggested_wording: item.suggested_wording.trim().slice(0, 900),
      },
    };
  }

  /**
   * The read-only check the confirmation dialog runs before the visitor is asked.
   *
   * :return: {ok: true, chars, findings} or {ok: false, reason}.
   */
  checkClear() {
    if (!this.text) {
      return { ok: false, reason: "There is nothing on the page to clear." };
    }
    return { ok: true, chars: this.text.length, findings: this.findings.length, source: this.source || "pasted" };
  }

  /**
   * Remove the contract and its findings from this tab. Nothing is stored, so this cannot
   * be undone.
   *
   * :return: The receipt.
   */
  clearContract() {
    const check = this.checkClear();
    if (!check.ok) {
      return check;
    }
    const cleared = { chars: check.chars, findings: check.findings };
    this.text = "";
    this.source = "";
    this.findings = [];
    this.rejected = [];
    this.version += 1;
    this.render();
    return { ok: true, cleared, version: this.version };
  }

  /**
   * Draw the page from the current state. Safe to call when there is no DOM.
   */
  render() {
    if (typeof document === "undefined") {
      return;
    }
    const textarea = document.querySelector("#contract-text");
    if (textarea && textarea.value !== this.text) {
      textarea.value = this.text;
    }
    const count = document.querySelector("#contract-count");
    if (count) {
      count.textContent = this.text
        ? `${this.text.length.toLocaleString("en-US")} characters${this.source === "sample" ? " · demonstration contract" : ""}`
        : "Nothing on the page yet.";
    }
    const summary = document.querySelector("#findings-summary");
    const list = document.querySelector("#findings-list");
    if (!summary || !list) {
      return;
    }
    const review = ContractPage.summarise(this.findings);
    if (this.findings.length === 0) {
      summary.textContent = this.text
        ? "No findings yet. Ask the assistant to review the contract, or press Review with the assistant below."
        : "Paste a contract above, or load the demonstration contract, then ask the assistant to review it.";
    } else {
      summary.textContent = `${review.count} findings: ${review.high} high, ${review.medium} medium, ${review.low} low.${this.example ? " This is the example review of the demonstration contract, written to show the layout. Connect a model key and ask the assistant to review your own contract." : ""}`;
    }
    list.replaceChildren();
    ContractPage.revealIndex = 0;
    for (const finding of this.findings) {
      list.append(ContractPage.renderFinding(finding));
    }
    if (this.rejected.length > 0) {
      const note = document.createElement("p");
      note.className = "finding-rejected";
      note.textContent = `${this.rejected.length} proposed finding(s) were refused because the quoted clause is not in the contract.`;
      list.append(note);
    }
  }

  /**
   * Build the money line, with the figures set as figures rather than buried in a
   * sentence, so the amount is the first thing the eye lands on.
   *
   * :param text: The finding's money-at-risk line.
   * :return: The paragraph element.
   */
  static moneyNode(text) {
    const wrap = document.createElement("p");
    wrap.className = "finding-money";
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = "Money at risk";
    const amount = document.createElement("span");
    amount.className = "amount";
    const pattern = /(\d[\d.,]*\s*(?:%|USD|EGP|EUR|days?|months?|years?)?)/g;
    let last = 0;
    let match = pattern.exec(text);
    while (match) {
      if (match.index > last) {
        amount.append(document.createTextNode(text.slice(last, match.index)));
      }
      const figure = document.createElement("span");
      figure.className = "fig";
      figure.textContent = match[1];
      amount.append(figure);
      last = match.index + match[1].length;
      match = pattern.exec(text);
    }
    if (last < text.length) {
      amount.append(document.createTextNode(text.slice(last)));
    }
    wrap.append(label, amount);
    return wrap;
  }

  /**
   * Build one finding card.
   *
   * :param finding: An accepted finding.
   * :return: The card element.
   */
  static renderFinding(finding) {
    const card = document.createElement("article");
    card.className = `finding finding-${finding.severity}`;
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--i", String(ContractPage.revealIndex || 0));
    ContractPage.revealIndex = (ContractPage.revealIndex || 0) + 1;
    const head = document.createElement("header");
    const label = document.createElement("h3");
    label.textContent = finding.clause_label;
    const severity = document.createElement("span");
    severity.className = "finding-severity";
    severity.textContent = finding.severity;
    head.append(label, severity);
    const quote = document.createElement("blockquote");
    quote.textContent = finding.clause_quote;
    const body = document.createElement("p");
    body.className = "finding-body";
    body.textContent = finding.finding;
    const money = ContractPage.moneyNode(finding.money_at_risk);
    const counter = document.createElement("details");
    const counterLabel = document.createElement("summary");
    counterLabel.textContent = "What the critic said";
    const counterText = document.createElement("p");
    counterText.textContent = finding.counter_argument;
    counter.append(counterLabel, counterText);
    const wording = document.createElement("details");
    const wordingLabel = document.createElement("summary");
    wordingLabel.textContent = "Suggested wording";
    const wordingText = document.createElement("p");
    wordingText.textContent = finding.suggested_wording;
    wording.append(wordingLabel, wordingText);
    card.append(head, quote, body, money, counter, wording);
    return card;
  }
}

/** The page object site-actions.js and site.js call. */
export class App {
  static page = new ContractPage();
}

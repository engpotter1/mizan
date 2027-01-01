// The contract the caller agent sends to Mizan. This page keeps only the text: the
// review itself happens on Mizan's network, in the visitor's browser, after they agree.
import { SAMPLE_CONTRACT } from "../../js/sample-contract.js";

/** Holds the contract text on the demonstration page. */
export class ContractText {
  constructor() {
    this.text = SAMPLE_CONTRACT;
    this.version = 0;
  }

  /**
   * Read the page state.
   *
   * :return: The contract text and the page's facts.
   */
  getState() {
    return {
      contract: { present: this.text.length > 0, chars: this.text.length, text: this.text },
      notes: {
        whatThisIs:
          "A demonstration page. The agent here is a caller: it reads this contract and hands the review to Mizan's agent network on another URL.",
        disclaimer: "Mizan explains contract language. It is not a lawyer and gives no legal advice.",
      },
    };
  }

  /**
   * Replace the text.
   *
   * :param text: The new contract text.
   * :return: {ok, chars, version} or a refusal.
   */
  setText(text) {
    const value = String(text || "");
    if (value.trim().length < 200) {
      return { ok: false, reason: "Paste at least 200 characters of contract text.", field: "contract" };
    }
    this.text = value;
    this.version += 1;
    return { ok: true, chars: value.length, version: this.version };
  }

  /**
   * Put the demonstration contract back.
   *
   * :return: The receipt.
   */
  loadSample() {
    return { ...this.setText(SAMPLE_CONTRACT), source: "sample" };
  }
}

/** The page object site-actions.js and handoff.js call. */
export class App {
  static page = new ContractText();
}

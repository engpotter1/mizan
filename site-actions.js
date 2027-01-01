// Registers Mizan's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every operation wraps ContractPage in js/contract.js, so the page's own buttons and
// the assistant follow one set of rules. The rule that matters: a finding is recorded
// only when its clause quote appears in the contract text, which is checked in
// ContractPage.recordFindings.
import { App } from "./js/contract.js";

/**
 * Describes Mizan's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getContractAction());
    actions.register(SiteActions.loadSampleAction());
    actions.register(SiteActions.recordFindingsAction());
    actions.register(SiteActions.clearContractAction());
  }

  /**
   * The read action: the contract text, the findings already on the page and the limits.
   *
   * :return: The action definition.
   */
  static getContractAction() {
    return {
      name: "get_contract",
      description:
        "Read the contract text on this page, the findings already recorded for it, and the site's limits. Call it before reviewing anything, and again in each turn that needs the text: the visitor can paste a different contract at any time, and tool results from earlier turns are not kept. Returns contract.text (empty when no contract is on the page), contract.version, findings, rejected quotes and notes. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getContract,
    };
  }

  /**
   * Return the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static getContract() {
    return App.page.getState();
  }

  /**
   * A write the agent may run without a dialog: put the demonstration contract on the page.
   *
   * :return: The action definition.
   */
  static loadSampleAction() {
    return {
      name: "load_sample_contract",
      description:
        "Put Mizan's demonstration consulting agreement on the page, replacing whatever contract is there. Call it only when the visitor asks to see the demonstration or has no contract of their own to paste. It is a fictional contract, and the page says so. Returns the new character count and version. Undoable: the visitor can paste their own text over it.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.loadSample,
    };
  }

  /**
   * Load the demonstration contract through the page's own function.
   *
   * :return: The receipt from ContractPage.loadSample().
   */
  static loadSample() {
    return App.page.loadSample();
  }

  /**
   * The write that puts findings on the page. Every clause quote is checked against the
   * contract text first, so an invented clause is refused.
   *
   * :return: The action definition.
   */
  static recordFindingsAction() {
    return {
      name: "record_findings",
      description:
        "Record the findings the agents agreed on, so they appear on the page beside the contract. Send the whole ranked set in one call; it replaces the findings already on the page. Each finding must quote the clause word for word from contract.text in website_get_contract: a quote that is not in the contract is refused and listed in the result's rejected array, and nothing is recorded for it. Returns accepted, rejected, the review counts and the new version. Does not send, sign or export anything.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["findings"],
        properties: {
          findings: {
            type: "array",
            minItems: 1,
            maxItems: 12,
            description: "The findings, worst first. Each one needs its clause quote copied exactly from the contract text.",
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "clause_label",
                "clause_quote",
                "finding",
                "money_at_risk",
                "severity",
                "counter_argument",
                "suggested_wording",
              ],
              properties: {
                clause_label: {
                  type: "string",
                  minLength: 1,
                  maxLength: 80,
                  description: "The clause number and short name, such as 3.3 Late payment.",
                },
                clause_quote: {
                  type: "string",
                  minLength: 25,
                  maxLength: 1200,
                  description: "The clause wording, copied word for word from the contract text. Do not paraphrase, shorten with ellipses or fix typos.",
                },
                finding: {
                  type: "string",
                  minLength: 1,
                  maxLength: 900,
                  description: "What this clause does to the visitor, in plain words, after the agents argued it.",
                },
                money_at_risk: {
                  type: "string",
                  minLength: 1,
                  maxLength: 240,
                  description: "The amount, rate or trigger the clause puts at risk, in the contract's own figures. Write exactly: not stated, when the clause names no amount.",
                },
                severity: {
                  type: "string",
                  enum: ["high", "medium", "low"],
                  description: "high when it can cost a large sum or remove a right; low when it is a nuisance to watch.",
                },
                counter_argument: {
                  type: "string",
                  minLength: 1,
                  maxLength: 900,
                  description: "The strongest argument the critic agent made against this finding, and how it was settled.",
                },
                suggested_wording: {
                  type: "string",
                  minLength: 1,
                  maxLength: 900,
                  description: "Replacement wording the visitor could ask for, or exactly: delete the clause, when nothing in it should survive.",
                },
              },
            },
          },
        },
      },
      execute: SiteActions.recordFindings,
    };
  }

  /**
   * Record the findings through the page's own check.
   *
   * :param args: The validated arguments with findings.
   * :return: The receipt, or {ok: false, reason} when the page refuses.
   */
  static recordFindings(args) {
    return App.page.recordFindings(args.findings);
  }

  /**
   * The irreversible action: remove the contract and its findings from this tab.
   *
   * :return: The action definition.
   */
  static clearContractAction() {
    return {
      name: "clear_contract",
      description:
        "Remove the contract text and every finding from this page. Nothing is stored anywhere, so this cannot be undone. Ask the visitor first whether they want the contract gone, then call it: the browser asks them to confirm before it runs. Returns what was cleared.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.clearContract,
    };
  }

  /**
   * Clear the page through the page's own operation.
   *
   * :return: The receipt.
   */
  static clearContract() {
    return App.page.clearContract();
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;

// The demonstration page's own actions. The caller agent reads the contract here and
// then hands the review to Mizan's network on another URL.
import { App } from "./js/contract-text.js";

class HandoffActions {
  static registerActions(actions) {
    actions.register(HandoffActions.readAction());
    actions.register(HandoffActions.sampleAction());
  }

  static readAction() {
    return {
      name: "get_contract_text",
      description:
        "Read the contract text on this page, word for word. Call it before handing anything to the Mizan network: the contract has to go in the request. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: HandoffActions.read,
    };
  }

  static read() {
    return App.page.getState();
  }

  static sampleAction() {
    return {
      name: "load_sample_contract",
      description:
        "Put the demonstration contract back on this page. Call it only when the visitor asks for the example again. Returns the character count.",
      effect: "write",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: HandoffActions.sample,
    };
  }

  static sample() {
    return App.page.loadSample();
  }
}

export const registerActions = HandoffActions.registerActions;

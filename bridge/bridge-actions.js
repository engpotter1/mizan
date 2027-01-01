// The actions Mizan shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls Mizan, this file runs in a hidden frame on Mizan's origin, which has no page.
//
// Only a read is shared, and only public facts: what Mizan checks, how to call it, and
// its limits. Nothing here can see the contract a visitor pasted on the page, and no
// write is shared.
import { MIZAN_FACTS } from "../js/mizan-facts.js";

/**
 * Shares Mizan's public capability description with the agent sites that call it.
 */
class BridgeActions {
  /**
   * Every site on the web may read this: it returns only what Mizan's public page shows.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared read.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.capabilitiesAction());
  }

  /**
   * Describe the shared read of Mizan's capabilities.
   *
   * :return: The action definition.
   */
  static capabilitiesAction() {
    return {
      name: "get_mizan_capabilities",
      description:
        "Read what Mizan checks in a contract, the network URL to call it by, how to send a contract, and what it cannot do. Changes nothing. Call it before sending a contract to review, or when your visitor asks what Mizan offers.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.capabilities,
    };
  }

  /**
   * Return Mizan's public facts.
   *
   * :return: The capability description.
   */
  static capabilities() {
    return {
      name: MIZAN_FACTS.name,
      tagline: MIZAN_FACTS.tagline,
      whatItDoes: MIZAN_FACTS.whatItDoes.slice(),
      clauseGroups: MIZAN_FACTS.clauseGroups.map((group) => ({ ...group })),
      network: { ...MIZAN_FACTS.network },
      howToCall: MIZAN_FACTS.howToCall,
      limits: MIZAN_FACTS.limits.slice(),
      disclaimer: MIZAN_FACTS.disclaimer,
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;

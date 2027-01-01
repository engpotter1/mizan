// What Mizan offers, in one place. The page renders it, and the action bridge returns it
// to other agent sites, so a partner's agent reads the same facts a visitor reads.
export const MIZAN_FACTS = {
  name: "Mizan",
  tagline: "Reads a contract and shows the clauses that cost you money. Five agents argue over every finding before it reaches you.",
  whatItDoes: [
    "Quotes the clause that carries a cost or removes a right, word for word from the contract.",
    "Names the trigger, the amount or rate, and whether the contract states a figure.",
    "Says what the critic argued against each finding, so an overstated finding is dropped before the visitor sees it.",
    "Gives the replacement wording to ask the other side for.",
  ],
  clauseGroups: [
    { name: "Money", what: "Fees, rates, interest, penalties, price escalation, expenses, deposits and minimum commitments." },
    { name: "Exit", what: "Renewal windows, notice traps, termination charges and non-refundable amounts." },
    { name: "Risk", what: "Indemnities, liability caps, warranties and what the contract does not limit." },
    { name: "Rights", what: "Licences over your data, assignment of what you build, waivers, jurisdiction and arbitration." },
    { name: "Change", what: "Terms one side may change alone, and what counts as accepting the change." },
  ],
  network: {
    name: "mizan_review",
    frontAgent: "mizan_judge",
    url: "https://engpotter1.github.io/mizan/mizan_review",
    manifest: "https://engpotter1.github.io/mizan/agent-manifest.json",
    bridge: "https://engpotter1.github.io/mizan/bridge/action-bridge.html",
    mcpDescriptor: "https://engpotter1.github.io/mizan/agent-mcp.json",
    discovery: "https://engpotter1.github.io/mizan/.well-known/nsdeploy.json",
  },
  howToCall:
    "List the network URL in the calling agent's tools and this site's origin in its allowed_peers. Mizan's network then runs in your visitor's browser, on their model and key, after they agree to the call. Send the contract text in the request; the reply quotes each clause and says what it costs.",
  limits: [
    "It does not read PDF or Word files: send or paste the text.",
    "It does not check the law of a particular country or court.",
    "It stores nothing: a review exists only in the tab that ran it.",
    "It does not sign, send or negotiate anything.",
  ],
  disclaimer:
    "Mizan explains contract language. It is not a lawyer and gives no legal advice. A qualified lawyer should review anything you are about to sign.",
  contact: "engpotter1@gmail.com",
};

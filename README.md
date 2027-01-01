# Mizan

Paste a contract and Mizan shows the clauses that cost you money. Five agents argue over
every finding before it reaches you, and the page checks every clause quote against the
text you pasted, so a finding can be argued with but not invented.

Mizan is an **open agentic website**: the agent network is published as JSON, the runtime
runs it in the visitor's browser, the visitor brings their own model and key, and another
agentic website can call the network and get the same review back.

- Live site: https://engpotter1.github.io/mizan/
- For agents: https://engpotter1.github.io/mizan/agents.html
- Network URL: `https://engpotter1.github.io/mizan/mizan_review`

## The agents

| Agent | Job |
| --- | --- |
| `mizan_judge` (front) | Runs the review, rules on the argument, records the findings on the page, explains what matters. |
| `clause_scout` | Finds the clauses that carry money or remove a right, and quotes each one word for word. |
| `cost_analyst` | Names the trigger, the amount or rate, and whether the contract states a figure at all. |
| `rights_reader` | Reads what the signer must do, by when, and what they give up. |
| `risk_critic` | Argues against the other three: what is overstated, what is ordinary, what they missed. |
| `redliner` | Writes the sentence to ask the other side for instead. |

## Why a finding cannot be invented

`website_record_findings` does not trust the model. Every finding carries a `clause_quote`,
and `js/contract.js` checks that quote against the contract text on the page after
collapsing whitespace and curly quotes. A quote that is not in the contract is refused,
returned to the agent in a `rejected` list, and never rendered. That is the whole point of
the five-agent argument: the critic can only subtract, and the page can only accept what
the contract says.

## Site actions

| Action | Effect | What it does |
| --- | --- | --- |
| `get_contract` | read | The contract text, the findings already recorded, the limits and the disclaimer. |
| `load_sample_contract` | write | Puts the demonstration contract on the page. |
| `record_findings` | write | Records the ranked findings, after checking every clause quote. |
| `clear_contract` | irreversible | Removes the contract and its findings from the tab; nothing is stored, so this cannot be undone. The visitor confirms it in a dialog. |
| `get_mizan_capabilities` | read, bridge | What Mizan checks and how to call it. Shared with every site, because it returns only what the public page shows. |

Mizan shares no write with other sites, so a caller can never record findings on someone
else's page or read a contract that is sitting in another visitor's tab.

## The handoff demonstration

`handoff/` is a second, separate agentic website in the same repository: its own manifest,
its own front agent (`mizan_caller`), and its own published network. Its only job is to
read a contract on its page and hand the review to Mizan's network, which is named by URL
in that agent's tools. Its visitor sees a consent card naming Mizan before anything is
sent, and Mizan's agents then run in the same browser.

- Page: https://engpotter1.github.io/mizan/handoff/
- Its network: https://engpotter1.github.io/mizan/handoff/mizan_handoff

## Run it locally

```shell
node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8090
```

`serve_site.mjs` sends the CORS header on the public agent files, which a plain static
server does not. Then open http://localhost:8090/, press **Load the demonstration
contract**, open **⚙ AI model settings**, and paste a key for hosted Otari
(`https://api.otari.ai/api/v1`) or connect OpenRouter. Ask "review this contract".

## Check it

```shell
node ../agentic-web/conformance/check_site.mjs http://localhost:8090/ --local-site
node ../agentic-web/conformance/check_site.mjs https://engpotter1.github.io/mizan/
```

The second is the check the judges run: it reads the published files and drives the page
in Chrome, and it reports PASS or FAIL with the checks that failed.

## What changed for the Open Agentic Web Challenge

Mizan began as a Devpost project about explaining legal documents in plain language: scan
a document, get a simplified explanation, see risks and steps, ask a chatbot. For this
challenge it was rebuilt as an open agentic website, and this repository is the new work:

- A six-agent Neuro SAN network (`mizan_review.hocon`) where five specialists argue over
  each finding and a judge rules on them, replacing the single chatbot.
- The site's own grounding check: every finding must quote the contract, and the quote is
  verified against the pasted text before it is recorded or rendered.
- The published agent artifacts: `agent-manifest.json`, `mizan_review.network.json`,
  `agent-mcp.json`, `.well-known/`, and the action bridge.
- A browser runtime mount with a bring-your-own-key model panel, so the site pays for no
  model calls.
- A shared read through the bridge, so another agentic website can call Mizan's network
  and get a review back, and an agent-facing page that documents how.
- The whole site: contract panel, findings cards, the argument view, and the "for agents"
  page.

## Licence

MIT for Mizan's own code. `runtime/` is the reference runtime from the Open Agentic Web
Challenge repository, used unchanged under the Apache License 2.0; see
`runtime/LICENSE.txt`.

Built by Hamza Nashy and Hady Nasr, team NUSC.

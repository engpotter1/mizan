// Mounts the runtime on the demonstration page. The runtime is the site's single copy,
// in ../runtime/, so this page adds no second copy of it.
export class HandoffMount {
  static GREETING = "I am the caller agent on this page. Say \"hand this contract to Mizan\" and I will read the contract here and pass it to Mizan's network. You will see a card asking whether to contact that site, and the review happens there.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("../runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("../runtime/sandbox-worker.js", siteBase).href,
      });
      HandoffMount.engine = booted.engine;
      const needsKey = !booted.engine.mockLLM
        && !booted.engine.publisherFundedLLM
        && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? "This demonstration needs your AI provider key. Add it in AI model settings below."
        : "Connected. Ask the caller agent to hand the contract to Mizan.";
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) {
          first.textContent = HandoffMount.GREETING;
        }
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "The demonstration could not load. You can still read the contract above.";
      console.error("Handoff startup failed", error);
      return null;
    }
  }
}

if (typeof window !== "undefined") {
  await HandoffMount.start();
}

const explorer = document.querySelector("#project-explorer");
const form = explorer.querySelector("form");
const topicInput = form.elements.topic;
const submitButton = form.querySelector("button[type=submit]");
const searchView = explorer.querySelector("[data-search-view]");
const resultView = explorer.querySelector("[data-result-view]");
const status = explorer.querySelector("[data-explorer-status]");
const searchHeading = explorer.querySelector("#search-heading");
const resultHeading = explorer.querySelector("#result-heading");
const noMatches = explorer.querySelector("[data-no-matches]");
const cards = explorer.querySelectorAll("[data-project-topics]");
const topics = new Map(Array.from(topicInput.options)
    .filter((option) => option.value)
    .map((option) => [option.value, option.textContent]));
let pendingRequest;

function showView(moveFocus) {
    const urlTopic = new URL(window.location.href).searchParams.get("topic");
    const showResults = topics.has(urlTopic);
    const savedTopic = history.state?.topic;
    topicInput.value = showResults ? urlTopic : (topics.has(savedTopic) ? savedTopic : "");
    searchView.hidden = showResults;
    resultView.hidden = !showResults;
    status.textContent = "";

    if (showResults) {
        let matchCount = 0;
        for (const card of cards) {
            const matches = card.dataset.projectTopics.split(" ").includes(urlTopic);
            card.hidden = !matches;
            if (matches) matchCount++;
        }
        resultHeading.textContent = `${topics.get(urlTopic)} projects (${matchCount})`;
        noMatches.hidden = matchCount > 0;
    }

    if (moveFocus) (showResults ? resultHeading : searchHeading).focus();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const topic = new FormData(form).get("topic");
    if (pendingRequest || !topics.has(topic)) return;

    const request = new AbortController();
    pendingRequest = request;
    submitButton.setAttribute("aria-disabled", "true");
    status.textContent = "Checking the selected topic…";

    try {
        const response = await fetch("https://api.oq-134b.site/validate-inputs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: { topic } }),
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)])
        });
        if (!response.ok) throw new Error(`Course API returned HTTP ${response.status}`);

        const data = await response.json();
        const validatedTopic = data?.inputs?.topic;
        if (!topics.has(validatedTopic)) throw new Error("The API did not return a listed topic.");
        if (request.signal.aborted) return;

        const url = new URL(window.location.href);
        history.replaceState({ topic }, "");
        url.searchParams.set("topic", validatedTopic);
        history.pushState({ topic: validatedTopic }, "", url);
        showView(true);
    } catch {
        if (!request.signal.aborted) {
            status.textContent = "Couldn’t check the topic. Select Show matching projects to try again.";
        }
    } finally {
        pendingRequest = undefined;
        submitButton.removeAttribute("aria-disabled");
    }
});

explorer.querySelector("[data-change-topic]").addEventListener("click", () => {
    const url = new URL(window.location.href);
    const topic = url.searchParams.get("topic");
    url.searchParams.delete("topic");
    history.pushState({ topic }, "", url);
    showView(true);
});

window.addEventListener("popstate", () => {
    pendingRequest?.abort();
    showView(true);
});

showView(false);
explorer.hidden = false;
document.querySelector("[data-explorer-fallback]").hidden = true;

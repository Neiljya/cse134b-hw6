const preferenceKey = "neil-portfolio-commit-compact";
const utcDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

class RepositoryUpdate extends HTMLElement {
    static observedAttributes = ["compact"];

    connectedCallback() {
        if (this.button) return;

        this.button = this.querySelector("[data-load-update]");
        this.status = this.querySelector("[data-update-status]");
        this.result = this.querySelector("[data-update-result]");
        this.details = this.querySelector("[data-update-details]");
        this.link = this.querySelector("[data-update-link]");
        this.date = this.querySelector("[data-update-date]");
        this.sha = this.querySelector("[data-update-sha]");
        this.notes = this.querySelector("[data-update-notes]");
        this.attributeChangedCallback();

        this.button.addEventListener("click", () => this.loadCommit());
        this.hidden = false;
    }

    attributeChangedCallback() {
        if (this.details) this.details.hidden = this.hasAttribute("compact");
    }

    async loadCommit() {
        if (this.loading) return;
        this.loading = true;
        this.button.setAttribute("aria-disabled", "true");
        this.result.hidden = true;
        this.status.textContent = "Checking GitHub for the latest commit…";

        try {
            const repository = this.getAttribute("repository");
            const response = await fetch(`https://api.github.com/repos/${repository}/commits?per_page=1`, {
                headers: { Accept: "application/vnd.github+json" },
                cache: "no-store",
                signal: AbortSignal.timeout(10000)
            });
            if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);

            const data = await response.json();
            const latest = Array.isArray(data) ? data[0] : null;
            const message = latest?.commit?.message;
            const date = new Date(latest?.commit?.committer?.date);
            const sha = latest?.sha;
            if (typeof sha !== "string" || !/^[0-9a-f]{40}$/i.test(sha) ||
                typeof message !== "string" || !message.trim() || !Number.isFinite(date.getTime())) {
                throw new Error("GitHub did not return a usable commit.");
            }

            const [title, ...body] = message.trim().split("\n");
            const notes = body.join("\n").trim();
            this.link.textContent = title;
            this.link.href = `https://github.com/${repository}/commit/${sha}`;
            this.date.dateTime = date.toISOString();
            this.date.textContent = utcDate.format(date);
            this.sha.textContent = sha.slice(0, 7);
            this.notes.textContent = notes;
            this.notes.hidden = !notes;
            this.result.hidden = false;
            this.button.textContent = "Check again";
            this.status.textContent = "Latest commit loaded.";
        } catch {
            this.button.textContent = "Retry GitHub request";
            this.status.textContent = "Couldn’t load the latest commit. Try again or open the GitHub repository above.";
        } finally {
            this.loading = false;
            this.button.removeAttribute("aria-disabled");
        }
    }
}

customElements.define("repository-update", RepositoryUpdate);

const widget = document.querySelector("repository-update");
const preference = document.querySelector("[data-update-preference]");
const checkbox = preference.querySelector("input");

try {
    checkbox.checked = localStorage.getItem(preferenceKey) !== "true";
} catch {
    // Keep the default if storage is unavailable.
}
widget.toggleAttribute("compact", !checkbox.checked);
preference.hidden = false;
document.querySelector("[data-update-fallback]").hidden = true;

checkbox.addEventListener("change", () => {
    const compact = !checkbox.checked;
    widget.toggleAttribute("compact", compact);
    try {
        localStorage.setItem(preferenceKey, String(compact));
    } catch {
        // The preference still works for this visit.
    }
});

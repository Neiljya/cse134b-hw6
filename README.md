# Neil Yang · CSE 134B Final Portfolio

**Live portfolio** [neiljya.github.io/cse134b-hw6](https://neiljya.github.io/cse134b-hw6/)

**Source** [Neiljya/cse134b-hw6](https://github.com/Neiljya/cse134b-hw6)

The portfolio is aimed at software engineering recruiters and engineers who want to see what I’ve built, how I built it, and how to contact me. It extends the [HW5 Eleventy exercise](https://github.com/Neiljya/cse134b-hw5/tree/main/ssg-exercises) into the main portfolio.

## Build and preview from a fresh checkout

Use Node.js 22 and npm. Run these commands at the repository root. From an existing `final-project` folder, start with `npm ci`.

```sh
git clone https://github.com/Neiljya/cse134b-hw6.git
cd cse134b-hw6
npm ci
npm run build
npm start
```

Open [the local preview](http://localhost:8080/). `npm run build` writes the complete static site to `_site/`. `npm start` serves that output and rebuilds when source files change. To serve only an existing build, run `python -m http.server 8080 --directory _site` after stopping `npm start`.

I verified the install, build, and preview from a fresh clone. I also checked all nine routes and their shared assets on the public deployment in a browser without a GitHub sign-in. The site screenshots below are from that deployment.

[GitHub Pages](.github/workflows/pages.yml) installs from the lockfile, builds with the deployment path supplied by GitHub, and publishes `_site/`. To move the site to a host that serves it at `/`, run `npm run build` and upload the contents of `_site/`. For a host that serves it under `/portfolio/`, run `npm run build -- --pathprefix=/portfolio/` and upload the same output directory there. Source templates use Eleventy’s `url` filter for navigation and assets. [Eleventy URL filter documentation](https://www.11ty.dev/docs/filters/url/)

## Part 1 · Migrate the portfolio to Eleventy

I moved the Home, About, Experience, Projects, and Contact pages to [Eleventy templates](src/) and brought the existing palette, theme switcher, view transitions, favicon, and résumé into the build. [The base layout](src/_includes/base.njk) owns the navigation, theme button, and page landmarks. [The footer include](src/_includes/footer.njk) is shared across all nine pages. The About page incorporates the story and hobbies copy. Contact now uses ordinary email and profile links in place of the assignment’s form that posted to a test endpoint. I removed the separate generator exercise, classroom demos, and missing photo and screenshot placeholders. The detail pages use a short, readable project flow to describe how each project works.

1. From Home, open About, Experience, Projects, and Contact. Each page should have its own heading and content, with the same header, theme switcher, and footer. Experience has a résumé preview and PDF download. Contact has a working email link. Paste the URLs into new tabs to check direct loads. [About](https://neiljya.github.io/cse134b-hw6/about/) · [Experience](https://neiljya.github.io/cse134b-hw6/experience/) · [Projects](https://neiljya.github.io/cse134b-hw6/projects/) · [Contact](https://neiljya.github.io/cse134b-hw6/contact/)
2. In the local source, temporarily replace `Software engineering portfolio` in `src/_includes/footer.njk` with `Shared footer check`. Rebuild and refresh Home, About, and a project detail. The new text should appear on all three. I confirmed it appeared in all nine output files, then restored the footer.
3. In the browser’s responsive mode, set the width to **375 px**. The navigation should wrap, and project cards should stack without horizontal scrolling. On a fresh Home load, press **Tab** to reveal the outlined **Skip to content** link. Press **Enter** to move focus to the main content. [Mobile keyboard screenshot](evidence/mobile-keyboard.png)

## Part 2 · Generate the project collection

[The project data](src/_data/projects.json) holds each entry’s slug, title, summary, technical description, tools, topics, and project flow. [The Projects index](src/projects.njk) lists entries through [a shared card include](src/_includes/project-cards.njk), and [the detail template](src/project-detail.njk) uses Eleventy pagination to write one HTML page per entry. Every detail has a **Back to projects** link.

1. Open Projects and follow the three project titles. Confirm that each detail has the matching heading, a description, and a return link. [RateMyDiningHall](https://neiljya.github.io/cse134b-hw6/projects/ratemydininghall/) · [MiniAWS](https://neiljya.github.io/cse134b-hw6/projects/miniaws/) · [VisualLink](https://neiljya.github.io/cse134b-hw6/projects/visuallink/)
2. For the rebuild check, I built with only RateMyDiningHall and MiniAWS and followed both links in the preview. I added VisualLink to `projects.json` and rebuilt with the same templates. Its card and `/projects/visuallink/` detail page appeared. To reproduce, back up `projects.json`, temporarily remove the VisualLink object, and build to a fresh folder with `npm run build -- --output=_site/before`. Restore the JSON and build with `npm run build -- --output=_site/after`. Compare the two `projects/index.html` files and look for `projects/visuallink/index.html` in the second output. Using fresh folders keeps files from a previous build out of the comparison.
3. Disable JavaScript in the browser, reload Projects, and open VisualLink by clicking its title and by pasting its URL into a fresh tab. Its implementation, impact, project flow, and **Back to projects** link should still work. [VisualLink with JavaScript disabled](evidence/visuallink-static.png)

## Part 3 · Check the latest MiniAWS commit

I replaced the HW5 spotlight’s random fact with a `<repository-update>` component on MiniAWS. A visitor who’s interested in backend work can see the most recent change and follow the exact commit on GitHub. The surrounding **Show commit details** checkbox toggles the element’s observed `compact` attribute. The compact view keeps the linked commit title and hides the date, short hash, and any longer message. The preference is restored from `localStorage`. The panel uses properties from the shared light and dark theme. [Widget markup](src/_includes/repository-update.njk) · [Widget script](src/assets/repository-update.js) · [MiniAWS detail](https://neiljya.github.io/cse134b-hw6/projects/miniaws/)

1. Navigate **Home → Projects → MiniAWS**. In **Latest GitHub commit**, Tab to **Check latest commit** and press **Enter**. Expect a checking message, then **Latest commit loaded** and a linked commit title. Open the link to review the change on GitHub. [Success screenshot](evidence/commit-loaded.png)
2. Use **Tab** or **Shift+Tab** to reach **Show commit details** and press **Space**. Confirm the title stays visible while the additional details disappear. Reload, verify the checkbox stays unchecked, then fetch again and confirm that the compact view persists. Use the header theme button and check the panel in both themes.
3. After the page loads, open browser DevTools → **Network request blocking** and block `*api.github.com/repos/Neiljya/MiniAWS-S3/commits*`. Select **Check latest commit** or **Check again**. The panel should say it couldn’t load the commit and offer **Retry GitHub request**. Unblock the URL and press **Enter** on Retry. The latest commit should appear without a page reload. [Blocked request](evidence/commit-blocked.png) · [Successful retry](evidence/commit-retried.png)
4. Disable JavaScript and reload MiniAWS. Its project description, flow, navigation, and source link should remain available. The panel advises visitors to open GitHub directly for the latest commit. [JavaScript-disabled screenshot](evidence/commit-no-javascript.png)

## Portfolio Walkthrough

### 1. Visitor task and design decisions

A recruiter assessing backend skills can start at Home, open **Projects**, choose **MiniAWS**, read how C++ file striping works, and use **Check latest commit** to decide which source change to inspect. The commit checker sits next to MiniAWS’s technical explanation and storage flow, where the visitor can understand the change in context. The same visitor can reach Experience or Contact from the shared navigation. [Home](https://neiljya.github.io/cse134b-hw6/) · [MiniAWS](https://neiljya.github.io/cse134b-hw6/projects/miniaws/)

Eleventy combines [`base.njk`](src/_includes/base.njk), [`projects.json`](src/_data/projects.json), and [`project-detail.njk`](src/project-detail.njk) at build time. The build writes HTML, then copies CSS, scripts, the favicon, and the PDF into `_site`. In the browser, [`repository-update.js`](src/assets/repository-update.js) upgrades the element, restores the checkbox setting, and listens for the visitor’s click. The click makes the network request to the public GitHub commits endpoint. The browser displays the response within the same page.

### 2. Testing and failure recovery

On the deployed MiniAWS page in Edge, a successful request displayed **Latest commit loaded** and linked to **Clarify storage node description in README**. With the GitHub request blocked, the old result was hidden and the panel displayed **Couldn’t load the latest commit. Try again or open the GitHub repository above.** After unblocking, **Retry GitHub request** restored the commit title on the same page. With scripting disabled, I could still read the overview, implementation, and impact, return to the Projects index, and follow the repository link. [Success](evidence/commit-loaded.png) · [Blocked](evidence/commit-blocked.png) · [Retried](evidence/commit-retried.png) · [JavaScript disabled](evidence/commit-no-javascript.png)

`loadCommit()` checks the HTTP status and the shape of the newest commit before displaying it. It uses `textContent` for the text and constructs the link from the repository in the page and the validated SHA. The `catch` branch supplies the retry button text and status message. The fallback and GitHub link are ordinary HTML in the include. [Script](src/assets/repository-update.js) · [Fallback markup](src/_includes/repository-update.njk)

### 3. Option A · Static rendering

Eleventy generates `/projects/visuallink/index.html` during `npm run build`. The `pagination` block in the detail template gives it one data entry and the `permalink` uses that entry’s slug. With JavaScript disabled in Edge, I could still read the VisualLink overview, see its webcam-to-pointer flow and tools, and follow the Projects and GitHub links. Open the generated page’s source to see that those elements are already in the HTML. [Template](src/project-detail.njk) · [VisualLink page](https://neiljya.github.io/cse134b-hw6/projects/visuallink/)

### 4. Option A · The API is frequently unavailable

I would save the last successfully validated commit in `localStorage` under a key specific to each repository, with a timestamp for when the browser retrieved it. In [`repository-update.js`](src/assets/repository-update.js), I’d keep the live request as the first attempt. If it fails, I’d validate the saved record and keep showing its commit link with **Last checked [date]** and **Couldn’t verify a newer commit**. With no valid saved record, I’d keep the existing retry message and source link. [`repository-update.njk`](src/_includes/repository-update.njk) would add an element for the retrieval time.

A cached commit may be old, but the time label lets a visitor decide whether to use it. I’d check a successful request followed by a blocked request, a clean browser with no saved result, corrupted storage, and a successful retry with a newer commit. The retry should replace the saved record and remove the unavailable status.

### 5. Evaluate an AI code review

Codex reviewed the `pagination` and `permalink` excerpt from [`project-detail.njk`](src/project-detail.njk) using the assignment prompt.

```yaml
pagination:
  data: projects
  size: 1
  alias: project
permalink: "/projects/{{ project.slug }}/index.html"
```

> Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.

![Screenshot of the Codex response recommending slug validation before Eleventy generates detail pages](evidence/ai-code-review.png)

The review identified that one template maintains all the detail pages and suggested validating URL slugs before rendering. The reasoning matches the source. The permalink uses `project.slug` as a path segment, the project card include uses it for links, and the JSON is loaded directly without a custom slug validator. I’d adopt validation in the project data-loading step, where the loader could name the offending entry. I’d test that a valid fourth slug produces a card and page, while a duplicate and a slug containing `/` each fail with an entry-specific error. This would add a small amount of build code and make content-editing errors easier to fix. The screenshot is a cropped rendering of the AI review response.

## Extra credit · Project explorer

From Projects, select **Explore projects by topic**. Choosing a topic submits a JSON `POST` to the course endpoint. [`project-explorer.js`](src/assets/project-explorer.js) calls `preventDefault()` in the submit handler, reads the selected topic, and sends `Content-Type: application/json` with `JSON.stringify({ inputs: { topic } })`. It checks `response.ok` and uses `data.inputs.topic` to select the result URL. The browser filters the cards rendered from the existing project data and swaps between the form and result views through the History API. Without `preventDefault()`, the native form submission would navigate away and interrupt that flow. [Project explorer](https://neiljya.github.io/cse134b-hw6/projects/explore/)

1. Choose **Distributed systems** and submit. In the Network panel, inspect the successful `POST` to `validate-inputs`. The result should show MiniAWS and the URL should end in `?topic=distributed-systems`.
2. Paste that URL into another tab or refresh it. The same result should appear. Use Back to see the form with **Distributed systems** still selected, then Forward to restore the result. The browser only sends a POST on form submission.
3. Choose **Game development**, which currently has no projects tagged with it. The result says **No projects match this topic**. [Empty-result screenshot](evidence/explorer-no-matches.png)
4. Block `*api.oq-134b.site/validate-inputs*` in DevTools after the form loads and submit a topic. The form stays visible and shows a retry message. Unblock the request and submit again to see the result. Visitors can always use **Back to all projects** to browse the static index.

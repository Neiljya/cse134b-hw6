# CSE 134B Homework 6 · Neil Yang’s Portfolio

[Live portfolio on Netlify](https://animated-salmiakki-e42383.netlify.app/)

## Build instructions

- Use **Node.js 22**
- Install dependencies with `npm ci`, which uses the committed `package-lock.json`. `npm install` also installs the dependencies.
- Run `npm run build` to generate the complete portfolio.
- The generated output folder is **`_site/`**. Publish this folder when hosting the static build.

Use these commands to clone, build, and preview the project.

```sh
git clone https://github.com/Neiljya/cse134b-hw6.git
cd cse134b-hw6
npm ci
npm run build
npm start
```

Open the [local preview](http://localhost:8080/). `npm start` serves the generated site and rebuilds as you edit.

## Rebuild checks

### Part 1 · Shared layout

1. In the local checkout, temporarily change `Software engineering portfolio` in [`src/_includes/footer.njk`](src/_includes/footer.njk) to `Shared footer check`.
2. Run `npm run build` and refresh the local Home, About, and Projects pages. The footer text should update on all three from that one edit. Restore the original text and rebuild.
3. Compare the same pages on the deployed site. Each page keeps its own main content and uses the shared navigation and footer. [Deployed Home](https://animated-salmiakki-e42383.netlify.app/) · [Deployed About](https://animated-salmiakki-e42383.netlify.app/about/) · [Deployed Projects](https://animated-salmiakki-e42383.netlify.app/projects/)

### Part 2 · Project collection

1. Back up [`src/_data/projects.json`](src/_data/projects.json). Temporarily remove the VisualLink entry, leaving RateMyDiningHall and MiniAWS. Build to a fresh folder with `npm run build -- --output=_site/rebuild-before`. Its `projects/index.html` should list two projects and `projects/visuallink/index.html` should be absent.
2. Restore the VisualLink entry and run `npm run build -- --output=_site/rebuild-after`. Its `projects/index.html` should now contain the VisualLink link, and `projects/visuallink/index.html` should exist. The data file is the only source change needed for both outputs.
3. On the deployed site, open Projects, follow the VisualLink link, and open the detail URL directly in a new tab. Disable JavaScript, reload, and use **Back to projects** to confirm that the index and links still work. [Deployed Projects index](https://animated-salmiakki-e42383.netlify.app/projects/) · [Deployed VisualLink detail](https://animated-salmiakki-e42383.netlify.app/projects/visuallink/)

## 1. Visitor Task and Design Decisions

My portfolio is for recruiters/engineers within the tech industry who want to see
a deliverable format on how I showcase my work. One task a reviewer might have is
to understand deeper on my projects and how the code is incrementally developed or
inspect specific code changes itself

From the homepage, the reviewer selects Projects -> MiniAWS, reads the implementation,
and then clicks `Check latest commit`. The panel shows the commit title and the links
to the exact change on GitHub. The `Show commit details` checkbox controls whether thed ate,
commit hash, or any other notes are visible. 
[Home](https://animated-salmiakki-e42383.netlify.app/) [MiniAWS](https://animated-salmiakki-e42383.netlify.app/projects/miniaws/)

The panel is placed next to the technical explanation on every project page as visitors 
reading the technical details are more likely into the technical aspects of the project
and the very next logical decision for visitors if they do read the technical details is
to ask potential questions, which can be answered if looking at specific code changes.

Eleventy uses `base.njk` for the shared layout, `projects.json` for project content, and `project-detail.njk`
to generate each detail page where it writes HTML and copies the styles, scripts, and any other necessary
assets during build time. 

`repository-update.js` restores the visitor's preferenes and fetches live data from GitHub and
updates the component in place whenever the button is clicked.

[Shared layout](src/_includes/base.njk) 
[Project data](src/_data/projects.json) 
[Detail template](src/project-detail.njk) 
[Component markup](src/_includes/repository-update.njk) 
[Component script](src/assets/repository-update.js)

## 2. Testing and failure recovery

During testing of the webcomponent, I experimented with a successful request vs. a blocked request. 
The successful request showed **latest commit loaded** and linked to
**clarify storage node description in README**. 

When I tried a blocked request, like trying to fetch to a private repo or one that doesn't exist, the panel 
hid the previous result and the result displayed **Couldn't load the latest commit. Try again or open the GitHub
repository above** and offered a **Retry GitHub request** button.

[MiniAWS](https://animated-salmiakki-e42383.netlify.app/projects/miniaws/)

I also tried disabling JavaScript and visitors could still read the project overview, implementation, and
other details. They could still use the navigation bar and return to the Projects page as well as open
the GitHub source. 

The `loadCommit()` method checks the HTTP status and validates the response before displaying the commit.
The `catch` block updates the status message and button label so the visitor can retry and there's default
fallbacks already embedded within the HTML
[Component script](src/assets/repository-update.js) 
[Fallback](src/_includes/repository-update.njk)

### 4. Visitors Have Trouble Finding the Right Entry

A simple way to improve the navigation of the project collection index would be to integrate a search
bar using regex. The search bar would match project titles, summaries, and tags all in one so its convenient for users to
find based off project name and project details. By default, I would use regex for the search bar but plain text would be the fallback so a query like `C++` works
even if JavaScript fails so at least the search bar remains useful

The script would compile the query with `new RegExp(query, "i")` inside a `try` block
An invalid pattern would restore the full list and show a message explaining what to fix. 
A valid query with zero matches would show **No projects match this search** and clearing would restore all cards.

A regex search runs at roughly linear time but the use case would allow the search bar to exist almost at no additional cost. Because a typical visitor wouldn't
need to search more than 1-2 keywords. Even so, to prepare for the worst case the search bar would enforce a word count limit, so possibly around a sentence long max
or 12 word limit.

Eleventy would still render all project cards, all the search bar would do is filter which ones appear. So by adding this feature, we help the user experience
without affecting performance (which would hinder the user experience).

### 5. AI Code Review
I asked ChatGPT to review the topic dropdown in `projects-explore.njk`, the collection template that lets visitors
filter project cards
[Reviewed template](src/projects-explore.njk)

![AI response](evidence/ai-code-review.png)

I would personally adopt the suggestion because topic names are likely to change as I add more
projects, which is almost guaranteed to happen if this is a live portfolio that is meant to be up to date. 

A data file also gives a singel source of truth to add/rename a topic and the template generates each option
the same way. But I would keep existing values like `distributed-systems` as the URL and the project cards
use that to find existing entries so changing those would likely break the cards.

To test, I would screenshot the labels and order and after rebuilding I would make sure that the ordering is the same.
Then I would click **Distributed systems** and confirm that it shows the same MiniAWS card as opening 
`?topic=distributed-systems` directly
[Project Explorer](https://animated-salmiakki-e42383.netlify.app/projects/explore/)

## Extra credit - Project explorer
[`project-explorer.js`](src/assets/project-explorer.js)

Removing prevent default would make the submit button navigate to `GET` and
sends the query `?topic=distributed-systems`. The form defaults to `GET` because it has no method or action attribute.

The JavaScrip thandler still starts the API `POST` request but the browser doesn't wait for the request to returnand
the navigation can interrupt the request before a response is processed. So MiniAWS can still appear after the page 
reloads because `showView(false)` would read `topic=distributed-systems` from the URL and display that card.
# Task 5: Portfolio Site on GitHub Pages

A static portfolio website that hosts my internship projects, deployed free with GitHub Pages.

**Live site:** `https://dheeraj-1105.github.io/` (replace with your own link after deploying)

![Desktop view](screenshots/desktop.png)

## What is in this repo
| Path | What it is |
|---|---|
| `index.html`, `style.css` | Portfolio home page |
| `404.html` | Custom "page not found" page |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |
| `assets/` | Project thumbnails |
| `task-1-landing-page/` | Task 1: Nakshatra Nights landing page |
| `task-2-todo-app/` | Task 2: Elevate To-Do app |
| `task-4-mobile-friendly/` | Task 4: mobile-friendly makeover (`before.html` and fixed version) |

All links are relative, so the site works at the root of `username.github.io` and also from a sub-folder.

## How I deployed it
1. Created a public repository named exactly `YOUR-USERNAME.github.io`.
2. Cloned it:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-USERNAME.github.io.git
   cd YOUR-USERNAME.github.io
   ```
3. Copied the site files into the folder.
4. Committed and pushed:
   ```bash
   git add .
   git commit -m "Add portfolio site"
   git push origin main
   ```
5. In the repository, opened **Settings → Pages**, set **Source** to **Deploy from a branch**, chose **main** and **/ (root)**, then clicked **Save**.
6. Waited 1 to 3 minutes and opened `https://YOUR-USERNAME.github.io`.

## Updating the site
Edit a file, then:
```bash
git add .
git commit -m "Describe the change"
git push
```
GitHub rebuilds the site automatically in about a minute. A hard refresh (Ctrl+Shift+R) shows the new version.

## Testing before deploying
Served over HTTP (like GitHub Pages) at the root and from a sub-folder:
- All internal links return 200 and all images load
- No console errors on any page
- No horizontal scrolling from 320px to 1440px
- HTML passes `html-validate`

To preview locally, right-click `index.html` in VS Code and choose **Open with Live Server**.

## What I learned
- Version control: commits record each change, and `git push` sends them to GitHub.
- Static hosting: GitHub Pages serves HTML, CSS and JS files straight from a repository for free.
- Deployment workflow: push to `main`, and the live site updates.
- Relative links keep a site working wherever it is hosted.



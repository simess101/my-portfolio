# Shane Simes, Portfolio

Personal portfolio of Shane Simes, a software developer in Richmond, Virginia working on security tools, memory forensics and machine learning.

Live at **https://simess101.github.io/my-portfolio/**

The site is built as an interactive terminal. It opens with a memory-dump animation that decodes into a short profile, then hands control to a command prompt where visitors can browse projects, work and research by typing commands or clicking them. Each project plays a scripted demo run in a terminal window.

## Features

- **Decode intro.** A stream of hex and noise resolves into readable fields, styled after strings extracted from a memory image. It can be skipped with Enter, runs only once per visit, and is skipped entirely for visitors with reduced motion turned on.
- **Command prompt.** Supports `projects`, `open <project>`, `work`, `research`, `resume`, `contact`, `whoami`, `help` and `clear`, with clickable shortcuts for each.
- **Project demos.** Animated sample runs for each project, with previous, next and autoplay controls and a link to the source on GitHub.
- **Work and research sections** covering in-house Revit tooling at Atlantic Constructors and a GA2025 conference paper on an emotional plant care VR simulator.
- **Light and dark themes,** remembered between visits, with keyboard shortcuts (Ctrl+L to clear, Ctrl+M to toggle the theme).
- **Responsive layout** that fits the start screen on a phone without scrolling.

## Stack

Plain HTML, CSS and JavaScript, with no framework, dependencies or build step. It's hosted on GitHub Pages, and the type is Archivo, Libre Caslon Text and Courier Prime from Google Fonts.

## Structure

```
index.html                page structure, work and research write-ups
style.css                 layout, light and dark themes, phone layout
app.js                    intro animation, command parser, project demos
Shane_Simes_Resume.pdf    resume linked from the site
```

Project, work and profile content lives in the data objects at the top of `app.js` (`PROJECTS`, `WORK_ITEMS`, `BIO`, `FIELDS`). Each project's demo is defined in the `script()` function.

## Security

The page sets a Content-Security-Policy that only allows its own script and stylesheet plus Google Fonts, and blocks inline scripts, plugins and outbound requests. All terminal output, including whatever a visitor types, is written with `textContent`, so typed input can't be rendered as HTML. The site stores nothing but the theme choice and a once-per-visit flag for the intro.

## Running locally

Open `index.html` in a browser. Fonts load when the machine is online.

# Yohannes | Personal Portfolio

A responsive personal portfolio built with plain HTML, CSS and JavaScript.

## Features

Typing animation, dark/light theme (saved in localStorage), interactive skills tree, project filters,
project details modal, working contact form, copy-email button, toast notifications, scroll progress bar,
active navigation, back-to-top button, loading screen, printable CV page and a custom 404 page.

## Structure

```
portfolio/
├── index.html
├── cv.html          (print or save as PDF)
├── 404.html
├── css/style.css
├── js/config.js     (your details: edit this first)
├── js/script.js
├── images/          (profile.jpg, project-1.png, project-2.png, project-3.png)
└── README.md
```

## Setup

1. Open `js/config.js` and enter your email, phone, GitHub, LinkedIn and Instagram.
2. Add `images/profile.jpg` and the three project screenshots.
3. Optional: paste a Formspree ID in `config.js` so the form delivers messages to your inbox.
4. Open `index.html` in a browser, or use the VS Code Live Server extension.

## Deploy (GitHub Pages)

Push the folder to a GitHub repository, then go to Settings > Pages and publish the `main` branch.

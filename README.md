# Train the trainer

A small web app for people learning to run training: a three-day course (2 hours a day, eight modules) with quizzes, a quick review, an outcome builder, a session planner with a live countdown mode, a teach-back rubric with timer, an activity library, warm-up games, flashcards, a glossary, question cards, a group maker, Word templates and progress badges.

Plain HTML, CSS and JavaScript, with no build step. Open `index.html`, or serve the folder from any static host such as GitHub Pages.

- `content.js`: modules, quizzes, rubric, activities, plan templates and the three daily schedules and practice day. Edit this to change the course; keep the ids.
- `slides.js`: class slides and trainee handouts for each day
- `docx.js`: makes the Word downloads
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: let people install the site and open it offline
- `art.js`: the animated illustrations
- `app.js`: behaviour and saving
- `style.css`: appearance

Published in Claude, each person's work is saved privately to their account. Hosted anywhere else, it is saved in that browser only.

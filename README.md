# cruz-marcos-jimenez.github.io

Study hub for the **AWS Certified AI Practitioner (AIF-C01)** exam, served with GitHub Pages at
https://cruz-marcos-jimenez.github.io

## Pages
- `index.html`: exam overview, domain checklist, services cheat sheet, key concepts
- `exams.html`: practice exams (3 exams × 65 questions), with an exam mode (90-minute timer) and a practice mode (instant feedback)

## Files
- `exams/exam-N.js`: questions for each exam. Each question has a domain, its options, the correct answer, an explanation for **every** option, and its source key(s).
- `exams/sources.js`: the trusted sources (official AWS documentation only), stored as `key: [title, url]`
- `exams/runner.js`: the exam engine (shuffling, timer, scoring, review)
- `app.js`, `styles.css`, `exams.css`: the hub page logic and styling

## Adding an exam
1. Copy `exams/exam-3.js` to `exams/exam-4.js`, then change `id` and `title`.
2. Keep the domain split at 13 / 16 / 18 / 9 / 9 questions (20 / 24 / 28 / 14 / 14%).
3. Every question needs `x` (one explanation per option) and `s` (source keys from `sources.js`).
4. Add `<script src="exams/exam-4.js"></script>` to `exams.html`.

Progress and attempt history are saved in the browser's `localStorage`.
The questions are original practice material, not real exam questions.

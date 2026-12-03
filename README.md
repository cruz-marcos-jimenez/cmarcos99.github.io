# cruz-marcos-jimenez.github.io

Study hub for the **AWS Certified AI Practitioner (AIF-C01)** exam, served with GitHub Pages at
https://cruz-marcos-jimenez.github.io

## Pages
- `index.html`: exam overview, domain checklist, services cheat sheet, key concepts
- `exams.html`: practice exams (6 exams × 65 questions, plus a 40-question scenario set), with an exam mode (90-minute timer) and a practice mode (instant feedback)

## Files
- `exams/exam-N.js`: questions for each exam. Each question has a domain, its options, the correct answer, an explanation for **every** option, and its source key(s).
- `exams/sources.js`: the trusted sources (official AWS documentation only), stored as `key: [title, url]`
- `exams/runner.js`: the exam engine (shuffling, timer, scoring, review)
- `app.js`, `styles.css`, `exams.css`: the hub page logic and styling

## Where the exams came from
| Exam | Source |
|---|---|
| 1–3 | Original questions written from the AWS exam guide and documentation |
| 4 | Adapted from the transcript `Transcript of AIF-C01 Exam Questions 2026 - 40 Mock Questions With Explanations.txt` (with corrections) |
| 5–6 | Original questions written from the topics in the transcript `Transcript of AWS Certified AI Practitioner (AIF-C01) – Full Course to PASS the Certification Exam.txt` |
| 7 | Original questions written from the topics in the transcript `Transcript of AWS AI Practitioner Full Course 2026 - Pass the Certification in One Video.txt` |

Every question also cites official AWS documentation in `sources.js`.

## Adding an exam
1. Copy `exams/exam-3.js` to `exams/exam-N.js`, then change `id` and `title`.
2. Keep the domain split at 13 / 16 / 18 / 9 / 9 questions (20 / 24 / 28 / 14 / 14%).
3. Every question needs `x` (one explanation per option) and `s` (source keys from `sources.js`).
4. Add `<script src="exams/exam-N.js"></script>` to `exams.html`.
5. If the questions come from a transcript or other material, name the source file in the exam's header comment and in the table above.

Progress and attempt history are saved in the browser's `localStorage`.
The questions are original practice material, not real exam questions.

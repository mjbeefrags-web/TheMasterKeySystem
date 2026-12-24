# The Master Key System

Charles F. Haanel's 24-part course as 24 places you walk through. Scrolling is distance: the lesson stands in the landscape, and at five points in each part there is something to try with your hands.

**Live:** https://mjbeefrags-web.github.io/TheMasterKeySystem/

## The text

- The lessons, questions and answers follow the edition copyrighted by Haanel in 1919 ([University of Michigan copy](https://archive.org/details/1922HaanelTheMasterKeySystem)). It is in the public domain in the United States, and Haanel died in 1949.
- The introduction to each part comes from the booklet he sent to enquirers ([Brigham Young University copy](https://archive.org/details/masterkeysystem1919haan)).
- The text was recovered from library scans and corrected against the page. Five plain misprints are put right in the lessons, and the site shows what was printed.
- Haanel's words are always set in Sorts Mill Goudy. Everything in the plain typeface is commentary written for this site. The commentary says where a claim is belief and not science, above all on illness.

## Working on it

```
npm install
npm run dev            # http://localhost:5191
npm test               # checks the book, the quotations and all 24 chapters
npm run build
npm run test:browsers  # every part in Chrome, Edge, Firefox and Safari's engine
```

`src/content` holds the book, `src/chapters` the commentary and activities, `src/world` the places. [WORLDS.md](WORLDS.md) describes each place and how one hands over to the next.

Every push to `main` is tested, opened in seven browsers and phones, and then published to GitHub Pages. The run's summary page lists how fast each part drew in each browser.

## For the reader

- Still pictures, larger text, keyboard use and a text-only version without 3D are all built in.
- Notes, answers and progress stay in your own browser.
- Nothing here is medical advice.

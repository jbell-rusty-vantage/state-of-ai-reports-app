# State of AI companion (preview)

The story of AI from 2018 to 2026, told beside the nine [State of AI Reports](https://www.stateof.ai). Each year opens with the landscape of the time, then asks you to guess the report's predictions, then uncovers the wall of results, then goes through the report's own segments.

This is a preview. The text is an AI-assisted draft that a person has not finished checking, and search engines are asked not to list the site.

## What is here

| Part | Status |
|---|---|
| Story, dates, figures and sources | All nine years, draft |
| Guess, then the wall | All 78 predictions, using the current verdicts |
| Commentary beside the original slides | 2022 only |
| Scenes, diagrams and photos | 2018 only |

## Run it

Needs Node 22 or later and pnpm.

```
pnpm install
pnpm dev
```

`pnpm build` checks the types and builds every page. There is no database and there are no secrets: pages are built once from the JSON in `content/`. A reader's guesses stay in their own browser.

## Change the content

- `content/YEAR.json`: story, dates, figures, sources, slide headlines
- `content/predictions.json`: every prediction with both verdicts and its evidence
- `content/2022-commentary.json`: our reading of the 2022 slides. Add `YEAR-commentary.json` in the same shape and that year's page picks it up.
- `content/visuals-2018.json` and `public/visuals/2018/`: pictures with their credits
- `components/Charts.tsx`: the small charts beside the stories

`scripts/import-content.py` rebuilds these files from the research folders.

## Before release

Remove the `robots` entry in `app/layout.tsx`, the header in `next.config.ts` and the preview line in `app/layout.tsx`.

## Credits

Slide images, slide headlines and quoted text are from the State of AI Reports by Nathan Benaich and, until 2022, Ian Hogarth, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Slides are compressed and otherwise unchanged. Logos, photos and charts inside them may belong to others. Each photo has its own license, listed on the site's credits page. The report's authors have not endorsed this project.

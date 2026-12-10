# FSC Fighter Mind – Season One

**New to the build? Start with [docs/HANDOVER.md](docs/HANDOVER.md).**

Concept mockup and team brief for **FSC Fighter Mind**, the AI training tool from Fightstar Championship, brought to you by Minds from Animoca Brands.

| Folder | What it is | Live on Netlify |
| --- | --- | --- |
| `site/` | Fightstar homepage mockup, FSC Fighter Mind landing page, logged-in demo, draft Terms and Privacy | https://fsc-fighter-mind.netlify.app |
| `brief/` | Season one project brief for PM, Design, Dev, Testing, Data and Support | https://fsc-fighter-mind-brief.netlify.app |

Both are static pages in `public/`, plus one Netlify Function (`netlify/functions/review.mts`) that stores the team's shared edits and comments in Netlify Blobs at `/api/review`.

## Connect to Netlify

Create one Netlify site per folder (or link the existing ones) and set:

| Setting | site | brief |
| --- | --- | --- |
| Base directory | `site` | `brief` |
| Build command | `echo ready` (from `netlify.toml`) | same |
| Publish directory | `public` (relative to base) | same |
| Functions directory | `netlify/functions` | same |

Existing Netlify projects: `fsc-fighter-mind` and `fsc-fighter-mind-brief`. In each, go to **Project configuration → Build & deploy → Link repository**, pick this repo and set the base directory above. Every push to `main` then redeploys.

## Editing

Open either page and use the toolbar at the bottom: **Test**, **Edit** (click text or images), **Comment** (click anything to pin a note), **Notes**, **Save for team**. Saved changes are shared with everyone who opens the link. Comments and edits live in Netlify Blobs, not in this repo: to make an edit permanent, change `public/index.html` and push.

## Notes

- Sample data throughout. Seven of the ten fighters are placeholders.
- Terms and Privacy are drafts for legal review.
- No login: anyone with the link can edit and comment. Turn on Netlify password protection before sharing widely.

## Deploys

`site/` is linked: every push to `main` redeploys fsc-fighter-mind. `brief/` is deployed by hand (not yet linked to Git).

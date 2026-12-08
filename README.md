# DAMA Križan – 3D scroll landing drafts (initial draft)

Three concept drafts of the landing page with scroll-driven, real-time 3D (Three.js + Lenis). Pick one, then it gets built into the real site on `main`.

| Page | Concept |
|---|---|
| `index.html` | Hub – links to the three variants |
| `variant-1-film.html` | **Film** – light, cinematic fly-through: nursery → irrigation install → finished hedge |
| `variant-2-produkt.html` | **Produktový film** – dark product film: sprinkler exploded view, species carousel, garden diorama |
| `variant-3-plan.html` | **Plán** – blueprint that dolly-zooms into 3D and builds layer by layer: terrain, irrigation, planting, colour |

Every variant continues below the film with the same content: services, hedge calculator, plant catalogue, process, FAQ and contact (`assets/content.js`).

## Run locally

```
node server.js
```

then open http://localhost:5178. Opening `index.html` straight from disk also works.

This branch is an orphan – it shares no history with `main` and does not trigger CI. It is pure static files, so GitHub Pages can serve it from this branch's root.

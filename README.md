# The Human Archive

An interactive, 3D exploration of a person. A translucent, glowing human body is the whole interface: rotate it, zoom in, touch a glowing point on an organ or system, and follow linked threads of research, projects, stories and ideas across the body.

## Files

- `index.html`: page shell, styles and UI.
- `app.js`: the 3D scene (Three.js 0.160 from a CDN, no build step), camera moves (GSAP), panel and index scrolling (Lenis), hotspots, pathways and routing.
- `works/`: standalone project pages that open full screen from a node's `embed` field.
- `works/motion.js`: shared motion layer for those pages. Lenis smooth scrolling plus GSAP ScrollTrigger effects (reading-progress line, parallax, heading settle). Add it to a new page with the four script tags listed at the top of the file.
- `archive.js`: **all the content**. Regions (places on the body) and nodes (things inside them, with links between them). Edit this file to fill the body with your own work.

## Run locally

Any static server works, for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000.

Links like `#neuro-oncology` open straight to a region or node.

## Status

Prototype. All content in `archive.js` is sample placeholder text.

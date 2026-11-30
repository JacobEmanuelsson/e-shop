# E-Shop: Void Arcade

A design-led gaming gear storefront built around an immersive, celestial landing page. The opening experience introduces an ethereal guardian holding a violet orb; scrolling carries visitors through the orb and into a practical, fully interactive shop.

## Project direction

- **Brand world:** premium gaming gear framed by a near-black cosmic void, rich violet light, and silver-white details.
- **Signature experience:** a Blender-created guardian and orb, with a camera journey that transitions into the storefront.
- **Store foundation:** an owned product catalog and API, backed by a database, with customer and admin workflows added in stages.
- **UX principle:** immersive visuals lead into clear shopping. Navigation, search, product details, cart, and checkout remain easy to use.

## Current status

The first Blender pass was a primitive blockout and looked too mechanical. The ethereal violet-awakening guardian artwork now fades in from a black void in the landing preview and in a Blender camera-plane study with a 120-frame lens move toward the centered orb. It is a 2.5D composition, not a finished 3D character sculpt. See [`blender/README.md`](blender/README.md) for the scenes and render steps.

## Design reference

See [`public/concepts/guardian-awakening-void.png`](public/concepts/guardian-awakening-void.png), [`public/concepts/guardian-realistic-void.png`](public/concepts/guardian-realistic-void.png), [`public/concepts/guardian-violet-void.png`](public/concepts/guardian-violet-void.png), and [`docs/art-direction.md`](docs/art-direction.md).

## Landing page preview

Run `python -m http.server 4173` from the repository root and open [http://localhost:4173/preview/](http://localhost:4173/preview/). The preview uses the Blender renders for a scroll-linked orb approach and includes illustrative products, category filters, and a local demo bag. It does not send signup data or place orders. See [`preview/README.md`](preview/README.md).

## Planned stack

- Next.js and React, using JavaScript/JSX
- PostgreSQL and Prisma for the product catalog and commerce data
- Zod for API input validation
- Blender for the landing-page scene and rendered animation assets
- A responsive storefront with reduced-motion support and a static visual fallback

The stack and feature scope will be implemented in milestones, starting with the visual prototype and core catalog experience.

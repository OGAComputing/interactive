# AlexCraft robot art

Game page: `_side/AlexCraft/index.html` (side project, not on the hub).

Five tiers, each from one Gemini image of the whole robot on white:

| Tier | Source | Look |
|------|--------|------|
| Wood | `wooden_robot_source.jpg` | light carved wood, brass bolts, green eyes/gem |
| Iron | `iron_robot_source.jpg` | clean polished charcoal iron, copper trim, round rivets, one-piece arms and legs, orange eyes/gem (redone 2026-11-12: the rusty version looked like a downgrade from wood) |
| Steel | `steel_robot_source.jpg` | shiny chrome, blue light strips, blue eyes/gem |
| Gold | `gold_robot_source.jpg` | polished gold, engraved swirls, ruby eyes, gem, studs and antenna ball; arms with cuffs and hands, legs with knee plates (2026-12-15, replaced a recolour of steel) |
| Diamond | `diamond_robot_source.jpg` | faceted icy crystal with rainbow glints, platinum trim, violet eyes, a big brilliant-cut gem (2026-12-15) |

## Prompts

Wood:

> Generate an image. A cute chunky toy robot hand-carved from warm light wood, game asset style for a children's game, bright cheerful cartoon with soft shading. Full body, perfectly front-on and symmetrical, standing straight, centred, filling most of the frame from top to bottom. It is built from separate blocky wooden parts with clear white gaps between every part so nothing overlaps: a square head with two round glowing green eyes and a small smile, a thin wooden antenna on top of the head ending in a small round ball, a rectangular body with a round glowing green gem set in the middle of the chest, two arms hanging straight down beside the body with a clear gap between each arm and the body, and two short legs with chunky feet with a clear gap between the legs. Visible wood grain, small brass bolts at the joints. Plain pure white background, no floor, no shadow, no other objects. No text anywhere.

Iron and steel start with "Generate an image of exactly one robot, a single character on its own, not a sheet of views." (without it Gemini drew three robots), swap the material sentences, and use orange (iron) or electric-blue (steel) for the eyes and gem:

- Iron: "built from strong polished iron … built from seven separate blocky iron parts … Each arm is ONE solid chunky block from shoulder to hand like a toy block, with no elbow joint, no segments and no gaps inside it. Each leg is ONE solid chunky block including its foot, with no knee joint, no segments and no gaps inside it. The iron looks brand new, tough and well made, a clear upgrade from wood: clean smooth dark charcoal-grey metal with a soft satin sheen and gentle highlights on the edges, neat round rivets in rows around the edges, thick bevelled armour plates, and warm copper trim bands around the eyes, the gem, the shoulders and the feet. No rust, no scratches, no dirt, no wires and no light strips." Without the one-solid-block sentences Gemini splits the arms at the elbow. Keep iron free of lights and electronics: those are what make steel the top tier.
- Steel: "built from brand-new polished steel … The steel is super shiny and cool: gleaming silver chrome plates with bright white highlights and little sparkle glints, smooth bevelled edges, sleek electric-blue light strips along the seams, like a futuristic hero robot."

Gold and diamond say "Generate a square image of exactly one robot …" and "the same cute style as a classic
tin toy robot", and describe each arm as one piece (rounded shoulder cap, chunky forearm with a studded cuff,
a rounded hand with a thumb, no gaps inside) and each leg as one piece (short, a knee plate, a big rounded
boot), "about as tall as the body". Asking for solid one-block arms like iron's gave plain gold bars with no
hands, which looked worse than steel. Gold: "rich, warm and super shiny, like a royal treasure … bevelled armour
plates, delicate engraved swirls and small ruby studs, clearly fancier than a shiny steel robot". Diamond:
"carved from clear faceted diamond crystal: pale icy blue-white, see-through in places, covered in cut facets that
catch rainbow glints, with bright white star sparkles and thin polished platinum edges and trim … clearly fancier
than a solid gold robot". Long prompts freeze Gemini's box if typed; put them in with `document.execCommand('insertText', …)`.

## Cutting

`python chop_robot.py <repo>/_side/AlexCraft/robot [preview.png]` cuts all five into
`robot/<skin>/<part>.webp` (+ `head_off.webp`, eyes unlit; the body gets an empty dark socket)
and writes `robot/layout.json` (including each head's eye positions, where the page puts googly
eyes, which glow once the power gem is built). Copy its numbers into `LAYOUT` in the page. `STRETCH` makes a
part taller before scaling when its shape is far from the wooden part's (the iron body and arms); `SCALE` shrinks
a part, keeping its shape (the long gold and diamond legs, which would otherwise run off the bottom).

The part regions, eye circles and gem circle for each image are hard-coded in `SKINS`. A new
image needs them re-measured. All tiers share the wooden robot's frame so parts can be mixed;
see the docstring for how iron/steel parts are scaled and pinned. The preview shows each tier
plus a mixed robot, which is the quickest check.

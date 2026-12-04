# Y9 Creative Media — artist bank prompts

Ten made-up artists for the taster's photo bank (plan: `Knowledge Base/project_y9_creative_media_taster_mtp.md`,
"The artist bank"). Generated with `/artist-bank` (Gemini in Chrome). Each artist gets two shots:

- **studio**: a plain backdrop, so Select › Subject cuts them out cleanly (L1 double exposure, L4 cut-out)
- **stage**: an empty, lit stage in the artist's style, with no band on it. Students cut their artist out of
  the studio shot and place them on the stage themselves (L4), so the two can never mismatch (Gemini can't keep
  made-up faces the same between chats). Decided 2026-12-02.

Images are saved full size in `images/` (not committed: master copies go in the Y9 asset pack on Drive).
File names: `AI_<Artist>_<shot>.jpg`, e.g. `AI_NovaRae_studio.jpg`.

**Lessons from the first band (2026-12-02):** Gemini (school Edu account) gives 896 × 1200 px images. It draws
brand-style logos on guitar headstocks, T-shirts and amps unless each is ruled out by name, so every prompt
with instruments should say "plain guitars with blank headstocks", "completely plain, unprinted T-shirts" and
"no amplifiers in view". It sometimes answers "something went wrong": just retry in a fresh chat.

**Lessons from the full run (2026-12-02):**
- **Clothing (Nick, 2026-12-02):** normal pop styling is fine, including crop tops and short shorts, so don't ask Gemini for "modest" outfits (it looks odd) and don't ask for revealing ones either. Reject only anything very revealing or sexualised (underwear-like outfits, suggestive poses).
- Trainers come out with brand-style swooshes and ankle patches unless the prompt says "plain unbranded shoes, no swooshes, badges or patches".
- **Shorter prompts work better.** Prompts over ~1,000 characters often froze the Gemini tab while typing; the short versions typed cleanly and passed first time.
- The school account has a **daily image limit**: about 25 requests (including failed ones) in one session. Spread the bank over two days.
- **Feet must be in frame (Nick, 2026-12-04):** the stage floor shows in front of the crowd, so a cut-out with no feet doesn't work.
- Some stage images come with a thin white border; crop it in Photoshop.

## Style: studio (paste at the start of every studio prompt)

> Photoreal music promo photograph, portrait orientation 3:4. Shot in a photo studio against a
> plain seamless paper backdrop in one flat colour that contrasts with the clothes and hair, with
> nothing else in the background. Soft, even studio lighting with a clear edge between the people
> and the backdrop. Every person fully in frame from hair to the soles of their shoes, with a strip of
> empty floor below the feet and space above the heads. All performers are adults aged 18 to 30, fully clothed, outfits with no logos, brand
> names or printed words. Natural hands with five fingers. The people are made up and must not look
> like any real celebrity or musician. No text, watermarks or lettering anywhere. The backdrop fills
> the whole frame edge to edge and curves under their feet as the floor: no lights, stands, walls or
> floor visible. Any instrument or microphone is fully in frame, with blank headstocks and no logos.

## Style: stage (paste at the start of every stage prompt)

> Photoreal photograph of an empty concert stage just before the show starts, portrait orientation
> 3:4, taken from the crowd. Coloured stage lights and light beams through haze. The empty stage floor
> is in sharp focus across the middle of the frame, with a clear open space in the centre where a
> performer could stand. The dark crowd's raised hands as silhouettes along the bottom edge. Nobody on
> the stage at all: no performers, people or silhouettes on stage. No amplifiers. Absolutely no text,
> logos, brand names, banners, screens with words, watermarks or lettering anywhere.

---

## 1. LUMI.NA — K-pop girl group, 5 members (track: pop)
### studio → `AI_LUMINA_studio.jpg`
> Five young women in a K-pop girl group, standing in a synchronised pose, in coordinated pastel
> pink, lilac and silver stage outfits (each one different but matching), bright styled hair.
> Backdrop: deep navy.
### stage → `AI_LUMINA_stage.jpg`
> A wide, glossy white stage for a dance group, pastel pink and blue light, confetti falling through the beams.

## 2. VANTA7 — K-pop boy group, 7 members (track: electronic)
### studio → `AI_VANTA7_studio.jpg`
> Seven young men in a K-pop boy group in black and white streetwear, each with one bright colour
> accent (a jacket, hair colour or trainers), standing in a staggered V formation, cool expressions.
> Backdrop: pale grey.
### stage → `AI_VANTA7_stage.jpg`
> A black stage with sharp white and red light beams shining up from the floor, angular light shapes, seen from a low angle.

## 3. Nova Rae — solo pop singer (track: pop)
### studio → `AI_NovaRae_studio.jpg`
> A young woman pop singer, early 20s, bold bright pink hair, sequinned silver jacket over a black
> top, a little glitter on her cheeks, a confident smile straight to camera, hand on hip.
> Backdrop: teal.
### stage → `AI_NovaRae_stage.jpg`
> A single microphone on a stand at the front centre of the stage, purple and gold light, glitter sparkling in the beams.

## 4. Kairo — UK rapper (track: hip-hop)
### studio → `AI_Kairo_studio.jpg`
> A young Black British man, early 20s, rapper, in a dark green puffer jacket, plain white T-shirt
> and a thin silver chain, serious calm expression, arms folded. Backdrop: warm orange.
### stage → `AI_Kairo_stage.jpg`
> A single microphone stand at the front centre of a dark stage, cool blue and white light cutting through thick smoke.

## 5. The Static Hearts — indie rock band, 4-piece (track: rock)
### studio → `AI_StaticHearts_studio.jpg`
> A four-piece indie rock band, two young women and two young men of mixed ethnicities, in denim
> jackets, plain T-shirts and boots, one holding an electric guitar, one a bass, standing close
> together, relaxed and unsmiling. Backdrop: mustard yellow.
> The mustard yellow paper backdrop fills the entire frame edge to edge and curves under their feet
> as the floor: no lights, light stands, walls, ceiling or concrete floor visible anywhere. Both
> guitars are held upright and the whole of each guitar, including the headstock, is well inside
> the frame with space on both sides.
<!-- 2026-12-02: the backdrop/headstock lines fixed try 1 (studio lights and floor in view, bass cut off);
     try 2 still had faint script logos on the headstocks. Next try: add "blank headstocks with no logos". -->
### stage → `AI_StaticHearts_stage.jpg`
> A plain drum kit at the back of the stage with a blank white bass drum, one microphone stand at the front, warm amber and red light.

## 6. Paper Satellites — pop-punk trio (track: rock)
### studio → `AI_PaperSatellites_studio.jpg`
> A pop-punk trio, two young men and one young woman, in checked shirts, black skinny jeans and
> canvas trainers, all three jumping in the air with big grins, one with dyed blue hair.
> Backdrop: bright red.
> The bright red paper backdrop fills the entire frame edge to edge and curves under their feet as
> the floor: no lights, light stands, walls or floor visible. Completely plain, unprinted shirts and
> plain canvas trainers. No instruments. Every head, hand and foot well inside the frame.
### stage → `AI_PaperSatellites_stage.jpg`
> A plain drum kit at the back of the stage with a blank white bass drum, one microphone stand at the front, bright green and white strobe light.

## 7. DUSKWAVE — electronic DJ duo (track: electronic)
### studio → `AI_Duskwave_studio.jpg`
> An electronic music DJ duo, a young man and a young woman, in matching black jackets with
> reflective silver details, each wearing a futuristic LED visor glowing cyan over their eyes,
> standing back to back. Backdrop: deep purple.
### stage → `AI_Duskwave_stage.jpg`
> A DJ deck on a raised platform at the back centre with nobody behind it, green laser beams fanning out through thick haze, magenta and cyan light.

## 8. Amara Sol — R&B / soul singer (track: hip-hop)
### studio → `AI_AmaraSol_studio.jpg`
> A young woman R&B and soul singer, mid 20s, natural curly hair, a long cream satin coat over a
> gold top, dark trousers and plain gold ankle boots, holding one small vintage silver microphone in
> her hand (no microphone stand, no cable), calm and soulful expression. Backdrop: deep burgundy.
### stage → `AI_AmaraSol_stage.jpg`
> An intimate theatre stage with deep red curtains, one vintage silver microphone on a stand in a warm gold spotlight at the centre.

## 9. Tobi Ade — Afrobeats singer (track: pop)
### studio → `AI_TobiAde_studio.jpg`
> A young Nigerian British man, early 20s, Afrobeats singer, in a bright orange and blue patterned
> short-sleeved shirt and cream trousers, caught mid-dance move with a big smile. Backdrop: pale
> sky blue.
### stage → `AI_TobiAde_stage.jpg`
> An outdoor festival stage at sunset, an orange and pink sky behind the lighting rig, warm light on the empty stage floor.

## 10. Harbour & Pine — folk-pop duo (track: pop)
### studio → `AI_HarbourPine_studio.jpg`
> A folk-pop duo, a young man with an acoustic guitar and a young woman with a banjo, in knitted
> jumpers and long wool coats, standing side by side, warm smiles. Backdrop: forest green.
### stage → `AI_HarbourPine_stage.jpg`
> A small outdoor festival stage strung with warm fairy lights, two wooden stools and a microphone stand, golden hour light, autumn trees behind.

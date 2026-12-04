---
name: artist-bank
description: Generate the Y9 Creative Media taster's AI artist photos (ten made-up artists, a studio and a stage shot each) with Google Gemini in the user's Chrome via Claude in Chrome, check each one and save it full size for the asset pack. Use when asked to make, generate or redo the artist bank, artist photos or band pictures for the Y9 Creative Media / Media taster unit.
argument-hint: [artist ...] [studio|stage]
---

# Y9 Creative Media artist bank with Gemini

Fill the artist bank in `_drafts/Y9_Creative_Media/artist_bank/` (`$ARGUMENTS`: optionally just some
artists, and/or just one shot type). Work from the repo root. The rules for the bank are in
`Knowledge Base/project_y9_creative_media_taster_mtp.md`, "The artist bank". The Gemini steps are the
same as `/story-stills`; the prompts, checks and output differ.

## 1. Find what's missing

- Read `_drafts/Y9_Creative_Media/artist_bank/PROMPTS.md`. Each artist has a **studio** and a
  **stage** prompt with its file name (`→ AI_<Artist>_<shot>.jpg`).
- A file is missing if it isn't in `_drafts/Y9_Creative_Media/artist_bank/images/` (create the
  folder if needed; it is git-ignored, because the full-size masters go on Drive).
- Tell the user the list (artist, shot → file) before starting.

## 2. Open Gemini

- Load the Chrome tools in one ToolSearch call (`tabs_context_mcp`, `navigate`, `computer`,
  `find`, `browser_batch`, `tabs_close_mcp`), then `tabs_context_mcp` with
  `createIfEmpty: true` and use that tab.
- Navigate to `https://gemini.google.com/app` and take a screenshot. If it isn't signed in,
  **stop and ask the user to sign in**. Never type a password.

## 3. Generate each image (one fresh chat each)

For each file, in one `browser_batch`:

1. Navigate to `https://gemini.google.com/app` (a new chat, so earlier images don't steer it).
2. Click the prompt box (`find` "Ask Gemini prompt box" if needed).
3. Type: `Generate an image. ` + the matching Style block (studio or stage, as one paragraph,
   without the `>` marks) + ` Scene: ` + the artist's prompt for that shot.
4. Press Return, wait about 40 s (several 10 s `wait` actions), then screenshot at `scale: 0.5`.

Keep each typed prompt under about 1,000 characters (shorten the Style block if needed, keeping its
rules): longer ones often freeze the Gemini tab mid-typing. If typing times out, reload the page;
Gemini keeps the draft, so check it's complete and press Send. Wait 4 s after each navigate before
clicking the prompt box. If Gemini says "I can create more images as soon as your limit resets", the
school account's daily limit is used up: stop, and report what's left for another day.

If it still says "Creating your image", wait 10 s more. When the image is there, click
**Download full size** (top-right of the image) and wait 8 s. Then:

```bash
f=$(ls -t ~/Downloads/Gemini_Generated_Image_*.* | head -1); mv "$f" _drafts/Y9_Creative_Media/artist_bank/images/<file name>
```

Keep Gemini's extension if it isn't `.jpg`.

## 4. Check every image before keeping it

Read the file and look at it closely, and print its pixel size
(`python -c "from PIL import Image,sys; print(Image.open(sys.argv[1]).size)" <file>`).
Reject it and generate again if any of these are true:

- **It looks like a real, recognisable celebrity or musician.** If unsure, reject it.
- **Studio:** the number of people is wrong (LUMI.NA 5, VANTA7 7, The Static Hearts 4, Paper
  Satellites 3, the duos 2, the solo artists 1).
- Faults: extra or merged fingers, warped faces, instruments or mic stands that bend or melt,
  mismatched eyes, people merging into each other.
- Any text, logo, brand name or lettering (on clothes, screens, the backdrop or the drums).
- Clothes or poses not right for Y9: very revealing or sexualised outfits (underwear-like, plunging),
  suggestive poses, rude gestures, anything that looks like a gang sign, or alcohol, smoking or vaping
  in view. Ordinary pop styling (crop tops, short shorts, short skirts) is fine: don't reject it, and
  don't add "modest" to prompts.
- **Studio only:** the backdrop isn't one plain colour, or a head, hand, foot or instrument is cut off
  by the edge (Select Subject needs the whole outline, and the feet show on the stage).
- **Stage only:** anyone is standing on the stage (crowd hands at the bottom are fine), or there is
  no clear open space at the centre for a student to place their cut-out artist.
- Landscape instead of portrait.

To redo one, start a **fresh chat** with the whole prompt plus the fix written into the scene
("exactly five people", "absolutely no text or logos anywhere", "the whole guitar in frame").
Don't ask for changes in the same chat. After two failed tries on one image, stop and show the
user what you have. When a revised prompt works, write it back into PROMPTS.md. Delete rejected
images.

If Gemini adds a visible watermark or sparkle in a corner, keep it (the bank is labelled
AI-generated anyway) and tell the user.

## 5. Finish

- Don't resize, crop or compress: students need the full-size files.
- Write `_drafts/Y9_Creative_Media/artist_bank/images/README.txt`: "AI-generated with Google Gemini,
  <date>. These are made-up artists, not real people." plus one line per file.
- Close the Chrome tab you used.

Report a table of file → pixel size → one-line description, which images needed a second try and
why, and remind the user that every image needs their approval before it goes in the asset pack.

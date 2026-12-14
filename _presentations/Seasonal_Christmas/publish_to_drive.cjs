// Publish the one-off Christmas card deck to Drive as Google Slides, beside the lesson's asset folder: it goes in
// the "Y9 Creative Media" course folder (where Assets › Christmas is), in a folder of its own. The work is done by
// ../drive_publish.cjs; drive.json keeps the IDs so a republish replaces the same Slides file.
//
//   node publish_to_drive.cjs [L1_Christmas_Card.pptx] [--force | --dry-run]
//
// The page is topic-level (Seasonal/Christmas/Christmas_Card.html, no lesson folder), so the hub can't attach the deck
// to its Classroom post by itself: attach the Slides link to the post by hand.

require('../drive_publish.cjs')({ here: __dirname, folderName: () => 'Christmas card (Y8 and Y9)', deckName: () => 'Christmas card in Photoshop' });

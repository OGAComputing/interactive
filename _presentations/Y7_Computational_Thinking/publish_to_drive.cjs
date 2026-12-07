// Publish Y7 Computational Thinking lesson decks to Drive as Google Slides (the work is done by ../drive_publish.cjs;
// setup in "Publishing to Drive", Y10_BTEC_CDM/README.md).
//
//   node publish_to_drive.cjs                       rebuild every lesson deck, then upload each deck that changed
//   node publish_to_drive.cjs L1_Decomposition.pptx [--force]
//   node publish_to_drive.cjs --dry-run             rebuild and list what would be uploaded, without signing in
//
// Decks go to Key Stage 3 › Computational Thinking (beside Y8's Data Representation; termFolder in drive.json), each
// in a folder named after it, e.g. L1_Decomposition/L1_Decomposition. Its Slides ID is written to ../lesson-slides.json
// under Y7/Computational_Thinking/<deck name>, so the hub attaches it to the lesson's Classroom post.

require('../drive_publish.cjs')({ here: __dirname, folderName: (key) => key, deckName: (key) => key, lessonSlides: 'Y7/Computational_Thinking' });

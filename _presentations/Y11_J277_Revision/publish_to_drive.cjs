// Publish Y11 J277 revision (Exam Room) lesson decks to Drive as Google Slides: Key Stage 4 › GCSE Computer Science
// (J277) › Exam Room revision (see "Publishing to Drive" in README.md; the work is done by ../drive_publish.cjs).
//
//   node publish_to_drive.cjs                                  rebuild every lesson deck, then upload each deck that changed
//   node publish_to_drive.cjs L4_Networks_and_Topologies.pptx [--force]
//   node publish_to_drive.cjs --dry-run                        rebuild and list what would be uploaded, without signing in
//
// Each deck goes to a folder named after it, and its Slides ID is written to ../lesson-slides.json under
// Y11/J277_Revision/<deck name>, so the hub's Assign button attaches it to the lesson's Classroom post. A deck's name
// must match its lesson folder (L4_Networks_and_Topologies.pptx for Y11/J277_Revision/L4_Networks_and_Topologies/).
// J277_Deck_Template.pptx is not a lesson deck and is never published.

require('../drive_publish.cjs')({ here: __dirname, folderName: (key) => key, deckName: (key) => key, lessonSlides: 'Y11/J277_Revision' });

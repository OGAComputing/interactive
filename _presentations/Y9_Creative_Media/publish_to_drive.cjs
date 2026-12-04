// Publish the Y9 Creative Media lesson decks to the "Y9 Creative Media" Drive folder as Google Slides (the work is
// done by ../drive_publish.cjs; the folder is made by upload_assets.cjs and kept in drive.json).
//
//   node publish_to_drive.cjs                                  rebuild every lesson deck, then upload each deck that changed
//   node publish_to_drive.cjs L1_What_Is_Creative_Media.pptx [--force]
//   node publish_to_drive.cjs --dry-run                        rebuild and list what would be uploaded, without signing in
//
// Run make_cover_example.py first if images/ has been cleared. Each deck goes to a folder named after it, and its
// Slides ID is written to ../lesson-slides.json under Y9/Creative_Media/<deck name>, so the hub attaches it to the
// lesson's Classroom post.

require('../drive_publish.cjs')({ here: __dirname, folderName: (key) => key, deckName: (key) => key, lessonSlides: 'Y9/Creative_Media' });

// ---------------------------------------------------------------------------
// QUIZ CONFIG - this is the only file you edit when the PowerPoint changes.
//
// Each entry is one answer page on the phones. "slide" is the slide number in
// the PowerPoint; it is what guests see ("Slide 12") and what lands in the
// Google Sheet. If you insert/remove slides in the deck, fix the numbers here.
//
// Types:
//   choice  options: { A: "label", B: "label", ... }   -> saves the key ("A")
//   match   items: [...], options: { A: "...", ... }   -> saves e.g. "BCDA"
//   text    free text                                  -> saves what they type
//   map     image: "maps/europe.jpg"                   -> saves x,y (0-1, from top-left)
//
// Do NOT put correct answers in this file (it is public). They go in the
// "Key" tab of the Google Sheet.
// ---------------------------------------------------------------------------
window.QUIZ_CONFIG = {
  title: "Christmas Quiz",

  // Paste the Google Apps Script web-app URL here (ends in /exec).
  // While empty, the page runs in test mode and saves nothing.
  sheetUrl: "https://script.google.com/macros/s/AKfycbwgllpF0cIfEt7ewRykhx9nkJRKHQHxntOKjVbqiQWywGPo72RWBciwcP-Q0y_ldg_b/exec",

  // Teams shown on the first page, in the same order as the tiles in
  // teams.jpg (left to right, top to bottom; 2 columns).
  // Optional: give a team a pin (e.g. pin: "417") and the phone must enter it
  // to join that team. Leave "" for no PIN.
  teamImage: "teams.jpg",
  teams: [
    { name: "Crow Team",   pin: "8347" },
    { name: "Robot Team",  pin: "9250" },
    { name: "Spider Team", pin: "0880" },
    { name: "Bat Team",    pin: "0574" },
    { name: "Monkey Team", pin: "7619" },
    { name: "Finch Team",  pin: "1981" },
  ],

  questions: [
    // "slide" is the question's fixed id (it is what the Sheet's Key tab uses) and no longer
    // has to equal the PowerPoint slide number: "label" / "short" carry the number that is
    // on the slide in the current deck. After reordering the deck, change only those two.
    // --- Guess the year this picture was taken ---
    { slide: 5, label: "Slide 5", short: "5", round: "Guess the year", type: "choice", options: { A: "1948", B: "1957", C: "1963", D: "1969" } },
    { slide: 6, label: "Slide 7", short: "7", round: "Guess the year", type: "choice", options: { A: "1921", B: "1931", C: "1943", D: "1955" } },
    { slide: 7, label: "Slide 9", short: "9", round: "Guess the year", type: "choice", options: { A: "1902", B: "1920", C: "1935", D: "1944" } },
    { slide: 8, label: "Slide 11", short: "11", round: "Guess the year", type: "choice", options: { A: "1935", B: "1939", C: "1947", D: "1961" } },
    { slide: 9, label: "Slide 13", short: "13", round: "Guess the year", type: "choice", options: { A: "2012", B: "2005", C: "2004", D: "2010" } },
    { slide: 10, label: "Slide 15", short: "15", round: "Guess the year", type: "choice", options: { A: "1951", B: "1962", C: "1968", D: "1974" } },
    { slide: 11, label: "Slide 17", short: "17", round: "Guess the year", type: "choice", options: { A: "1912", B: "1936", C: "1944", D: "1959" } },
    { slide: 12, label: "Slide 19", short: "19", round: "Guess the year", type: "choice", options: { A: "1978", B: "1981", C: "1986", D: "1992" } },
    { slide: 13, label: "Slide 21", short: "21", round: "Guess the year", type: "choice", options: { A: "1919", B: "1932", C: "1946", D: "1958" } },
    { slide: 14, label: "Slide 23", short: "23", round: "Guess the year", type: "choice", options: { A: "1970", B: "1976", C: "1980", D: "1984" } },
    { slide: 15, label: "Slide 25", short: "25", round: "Guess the year", type: "choice", options: { A: "2022", B: "2025", C: "2026", D: "AI generated" } },

    // --- Three truths & one lie ---
    { slide: 29, label: "Slide 28", short: "28", round: "Three truths & one lie", prompt: "Which one is the lie?", type: "choice",
      options: { 1: "", 2: "", 3: "", 4: "" } },
    { slide: 30, label: "Slide 30", short: "30", round: "Three truths & one lie", prompt: "Which one is the lie?", type: "choice",
      options: { 1: "", 2: "", 3: "", 4: "" } },

    // --- Slowed-down animal sounds ---
    { slide: 35, label: "Slide 33", short: "33", round: "Animal sounds", prompt: "Match each sound to its animal", type: "match",
      items: ["Sound 1", "Sound 2", "Sound 3", "Sound 4"],
      options: { A: "African elephant", B: "Cat", C: "Dog", D: "Cricket" } },
    { slide: 36, label: "Slide 35", short: "35", round: "Animal sounds: birds", prompt: "Match each sound to its bird", type: "match",
      items: ["Sound 1", "Sound 2", "Sound 3", "Sound 4"],
      options: { A: "Bengalese finch", B: "Carrion crow", C: "Cuckoo", D: "Zebra finch" } },

    // --- Backwards songs ---
    { slide: 41, label: "Slide 38", short: "38", round: "Backwards songs", prompt: "Which song is this?", type: "text" },
    { slide: 42, label: "Slide 40", short: "40", round: "Backwards songs", prompt: "Which song is this?", type: "text" },
    { slide: 43, label: "Slide 42", short: "42", round: "Backwards songs", prompt: "Which song is this?", type: "text" },
    { slide: 44, label: "Slide 44", short: "44", round: "Backwards songs", prompt: "Which song is this?", type: "text" },

    // --- Brain teasers (worth 3 and 5 points) ---
    { slide: 50, label: "Slide 46", short: "46", round: "Brain teaser - a very slim cat", prompt: "Could a cat crawl under it? Start with yes or no and then explain briefly.", type: "text" },
    { slide: 51, label: "Slide 48", short: "48", round: "Brain teaser - ants on a stick", prompt: "What is the longest you might have to wait? Write the time first (for example 3 min) and then explain briefly.", type: "text" },

    // --- Where was this photo taken? ---
    // "label" is shown instead of "Slide N" and matches the caption on the photo slide;
    // "slide" is only an internal id here (101-107 Morgenstelle, 201-207 Tübingen).
    // Morgenstelle 7 (the stairs) comes first: it is the test round and is shown first in the deck.
    { slide: 107, label: "Morgenstelle 7", short: "M7", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 101, label: "Morgenstelle 1", short: "M1", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 102, label: "Morgenstelle 2", short: "M2", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 103, label: "Morgenstelle 3", short: "M3", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 104, label: "Morgenstelle 4", short: "M4", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 105, label: "Morgenstelle 5", short: "M5", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 106, label: "Morgenstelle 6", short: "M6", round: "Where is this? Morgenstelle", prompt: "Tap where the photo was taken", type: "map", image: "maps/morgenstelle.jpg", credit: "Aerial image: LGL-BW (2026), Datenlizenz Deutschland - Namensnennung - Version 2.0, www.lgl-bw.de" },
    { slide: 201, label: "Tübingen 1", short: "T1", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 202, label: "Tübingen 2", short: "T2", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 203, label: "Tübingen 3", short: "T3", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 204, label: "Tübingen 4", short: "T4", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 205, label: "Tübingen 5", short: "T5", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 206, label: "Tübingen 6", short: "T6", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
    { slide: 207, label: "Tübingen 7", short: "T7", round: "Where is this? Tübingen", prompt: "Tap where the photo was taken", type: "map", image: "maps/tuebingen.jpg" },
  ],
};

# J277 ISYS phrases from the past papers (2026-12-13)

Each Exam Room lesson aims for **3** ISYS phrases (`_presentations/ppt-guidelines.md` §10). **3 is a target, not a
limit** (Nick, 2026-12-13): critical foundation knowledge, or a point tested very often (most series, or many
marks), may take a lesson to 4 or 5. Nick's rule: choose them from
**(1) the foundation knowledge the rest of the area needs**, then **(2) the knowledge points tested most often**.
These are proposals for Nick to review; `/new-lesson` still confirms each lesson's phrases with him before building.

## How they were chosen

1. **Papers:** every J277 paper with a known mark allocation: the sample papers (SAM) and June 2022, 2023, 2024,
   2025 and 2026, both papers each: **12 papers, 960 marks, 6 series**. (Question-Engine's `sources/PDF/J277`; the
   June 2026 schemes aren't out yet, so those two papers are tagged from the questions alone. Old J276 papers left out:
   a different spec.)
2. **Tagging:** every question part is tagged with its spec area and the knowledge point its marks are for (a part
   with marks for two points is split). Data: `_teacher/j277-mark-schemes/past_paper_tags.csv`; counts:
   `python _teacher/j277-mark-schemes/isys_counts.py [area]`.
3. **Ranking:** by **series** (how many of the 6 series tested it: how reliably it comes up), then by **marks**.
4. **Foundation:** for each area, the point most of the area's other points can't be understood without (a
   judgement from the spec's order and what each point needs, e.g. 1.3b: protocols, layers and standards all need
   "protocol"). It is the first phrase, whatever its count.
5. **Choosing and wording:** the foundation, then the most-tested points, aiming for three; a fourth or fifth only
   for a point asked in 4+ of the 6 series or worth 12+ marks, or a foundation the lesson can't do without; no phrase twice in the series;
   the fact in the mark scheme's own words where they fit 1–4 words, so saying it earns the mark.

Six series is a small sample, so close counts (one series apart) are not a real difference: there the wider point,
or the one with more marks, wins.

## What the papers say overall

| Area | Marks (of 960) | Share | Lessons |
|---|---|---|---|
| 1.1 Systems architecture | 41 | 4% | L1, L24 |
| 1.2a Memory and storage | 54 | 6% | L3, L24 |
| 1.2b Data representation | 134 | 14% | L4, L6, L25 |
| 1.3a Networks, topologies | 75 | 8% | L7, L22 |
| 1.3b Wired/wireless, protocols | 50 | 5% | L9, L22 |
| 1.4 Network security | 27 | 3% | L10, L27 |
| 1.5 Systems software | 30 | 3% | L12 |
| 1.6 Ethical, legal… | 69 | 7% | L13, L27 |
| 2.1 Algorithms | 110 | 11% | L15 (+ trace tables in skills hours) |
| 2.2 Programming fundamentals | 213 | 22% | L16 + every skills hour |
| 2.3 Robust programs | 92 | 10% | L18, L26 |
| 2.4 Boolean logic | 30 | 3% | L19 |
| 2.5 Languages, IDEs | 35 | 4% | L21 |

- **In all 6 series so far:** binary shifts, sorting, trace tables, sub programs, SQL, data types, the three
  constructs, validation, logic circuits and truth tables. Iteration (loops) carries the most marks of any point (45).
- **The 8-mark Discuss** can be on any Paper 1 area. It is usually 1.6 (5 of these 6 series); June 2026's was star vs
  mesh topology (1.3a).
- **1.4 security is light in these papers** (27 marks; only "how to prevent it" came up more than once), as are 1.5
  and 2.4.

**What this can and can't tell us** (Nick, 2026-12-13): 12 papers is too few to say anything definitely will or
won't come up. Bandwidth, for example, could be asked next year. The counts only decide **emphasis**: which points
become ISYS phrases and get the most practice. Every spec point is still taught and on the knowledge cards.

## Proposed phrases

★ = needs its own Check / Reverse (the default "What is *fact*?" doesn't read naturally). "Was" = the earlier
proposal, where it changed.

| Lesson | Foundation | Most tested in the area | Proposed phrases |
|---|---|---|---|
| **L1** 1.1 | The CPU fetches and executes instructions (registers, performance and the cycle all build on it) | CPU components/registers 4/6, 14 marks · embedded systems 4/6, 12 · performance (clock, cache, cores) 3/6, 11 | **CPU … fetches, decodes, executes instructions** (Nick, 2026-12-13: decode added, as taught; the 2024 P1 Q6(a) scheme bolds "data/instructions" in each stage's mark) · **Program counter … address of next instruction** · **Embedded system … computer inside a device** ★. Was: Cache, Clock speed (performance is third). |
| **L2** Programming 1 | Variables (everything else stores into one) | variables and constants 4/6 · operators 3/6 (MOD, ^) · casting 3/6 | **Variable … named value that changes** ★ · **MOD … the remainder** · **Casting … changing the data type**. Was: DIV (not asked in these papers; MOD twice: 2023 P2 1c, 2024 P2 Q2). |
| **L3** 1.2a | Volatile vs non-volatile (RAM, ROM, virtual memory and secondary storage are all defined by it) | storage characteristics 5/6, **20 marks** · RAM vs ROM 4/6, 13 | **Volatile … lost when power off** · **ROM … stores start-up instructions** (scheme: "start-up instructions // BIOS") · **Characteristics … capacity, speed, durability, cost** ★ (the "choose a device and justify" questions; portability and reliability also count). Was: RAM, Virtual memory (3/6, 7 marks). |
| **L4** 1.2b numbers | Binary is base 2 (hex, shifts and addition all need place value) | shifts **6/6** · hex 5/6, 17 · units 5/6 · addition 4/6 | **Binary … base 2** · **Left shift … ×2 each place** ★ · **Nibble … 4 bits** (= one hex digit, and the units ladder). Was: Hexadecimal … base 16, Overflow (not in these 12 papers). |
| **L5** Programming 2 | Selection | trace tables **6/6, 26 marks** · selection 3/6, 16 | **Selection … chooses which code runs** · **Trace table … tracks variable values** (unchanged) |
| **L6** 1.2b chars, images, sound | Data is stored as binary codes: a character set gives each character a unique code | character sets 5/6, 18 · sound (sampling, sample rate, bit depth) 4/6, 23 together · image metadata 4/6 · compression 3/6, 14 | **Character set … every character's binary code** ★ · **Sample rate … samples per second** · **Bit depth … bits per sample**. Runners-up: Metadata … data about the file; Lossy … permanently removes data. Was: Colour depth, Compression. (Colour depth is *used* in 3 series' calculations, "how many colours in 7 bits", but not asked to define in these papers: practise it in the calculations.) |
| **L7** 1.3a | LAN vs WAN (topologies, hardware and the cloud all describe a network) | star/mesh 4/6, **21 marks** (and June 2026's 8-marker) · LAN/WAN 4/6 · cloud 3/6, 15 | **LAN … network on one site** · **Star topology … all connect to a switch** ★ · **Mesh topology … devices connect to each other** ★. Runner-up: The cloud … storage on remote servers. Was: Bandwidth (asked once, 2025; network performance 2/6). |
| **L8** Programming 3 | Iteration | iteration 5/6, **45 marks** (the most of any point); "why must this loop be condition-controlled" (2023) | **Iteration … repeating code** · **Count-controlled loop … repeats set times** ★ · **Condition-controlled loop … repeats until a condition** ★ |
| **L9** 1.3b | Protocol (protocols, layers and standards all need it) | wired vs wireless 3/6, 16 · IP and MAC addresses 3/6, 11 · named protocols 3/6, 9 | **Protocol … rules for communication** (scheme: "a set of rules for communication") · **IP address … identifies a device on a network** ★ · **MAC address … unique hardware address**. Wired vs wireless is the most-marked but is a comparison, not a term: kept for the knowledge cards. Was: Packet (not in these 12 papers). |
| **L10** 1.4 | Malware (the threats the methods prevent) | prevention methods 3/6, 16 (anti-malware, firewall, penetration testing, encryption, access levels) | **Malware … malicious software** · **Firewall … prevents unauthorised access** (the scheme's words) · **Penetration testing … finds weaknesses first** ★. Was: Phishing (social engineering 1/6). |
| **L11** SQL 1 | Field and record (SELECT names fields, WHERE picks records) | SQL **6/6, 23 marks**: write or correct SELECT … FROM … WHERE | **Field … one column** · **Record … one row** · **WHERE … picks the records** ★. Was: Query (not asked by name in these papers). |
| **L12** 1.5 | The operating system manages the hardware | utility software 4/6 · defragmentation 3/6, 13 · OS functions 2/6, 9 | **Operating system … manages the hardware** ★ · **Utility software … housekeeping and maintenance tasks** (the 2026 tick box, word for word) · **Defragmentation … moves file parts together** ★ |
| **L13** 1.6 | The issue types (ethical, legal, cultural, environmental, privacy) that every Discuss asks for | 8-mark Discuss 4/6, 32 · legislation 4/6, 19 (tick or name the Act) · open source 2/6, 14 | **Ethical issue … is it right?** ★ · **Data Protection Act … protects personal data** · **Computer Misuse Act … unauthorised access is illegal** ★. Runner-up: Open source … source code shared. Was: Open source, Proprietary. |
| **L14** Programming 4 | String | string handling 5/6, 18: concatenation 4 times, length, upper, left/right, substring | **Concatenation … joining strings** · **Substring … part of a string** · **.length … number of characters** |
| **L15** 2.1 | Abstraction and decomposition (how every algorithm is designed) | sorting **6/6, 26** (bubble 4×, merge 3×, insertion 2×) · searching 5/6, 25 · flowcharts 5/6 | **Abstraction … removing unnecessary detail** · **Binary search … needs sorted data** (asked as "a prerequisite", 2024) · **Bubble sort … swaps adjacent pairs** ★. Was: Decomposition (now runner-up, with Merge sort … split then merge). |
| **L16** 2.2 | Data type | data types **6/6, 17** · constructs **6/6, 16** | **Integer … whole number** · **Real … decimal number** · **Three constructs … sequence, selection, iteration** ★. Was: Boolean (it comes up inside the data type tables; teach it there). |
| **L17** Programming 5 | Array | arrays 4/6, 15 (two 6-markers on 2D arrays and loops over them) · linear search in code | **Array … fixed list, one data type** ★ · **Index … position, starting at 0** ★ |
| **L18** 2.3 | Validation (defensive design starts with it) | validation **6/6, 34 marks** · test data 5/6, 20 · errors 4/6, 17 · maintainability 4/6, 12 | **Validation … checks input is sensible** · **Boundary data … edge of the valid range** · **Logic error … runs, wrong result** ★. Was: Authentication (2/6, 5 marks): moved to L26. |
| **L19** 2.4 | The gates | circuits **6/6** · truth tables **6/6**, often "name the gate from its truth table" | **AND … both inputs 1** ★ · **OR … either input 1** ★ · **NOT … flips the input** ★. Was: Truth table (every question uses one, but none asks what it is twice). |
| **L20** Programming 6 | Sub program | sub programs **6/6, 27** (write a function with parameters and a return) · random numbers in 3 papers | **Function … returns a value** ★ · **Procedure … returns no value** ★ · **Parameter … value passed in** (unchanged) |
| **L21** 2.5 | High-level vs low-level (why translators exist) | IDE tools 4/6, 14 · compiler vs interpreter 3/6, 12 · high/low-level 3/6 | **High-level language … English-like, needs translating** ★ · **IDE … tools for writing code** · **Compiler … translates all at once** ★. Runner-up: Interpreter … translates line by line. |
| **L23** Programming 7 | File | file handling 3/6, 15 (open, readLine, writeLine, close) | **File … data kept after closing** (unchanged) |
| **L26** Robust code | Validation (from L18) | test data 5/6 · errors 4/6 · maintainability 4/6 · authentication | **Syntax error … breaks the language's rules** ★ · **Maintainability … easy to read and change** ★ · **Authentication … confirms who you are** ★ |
| L22, L24, L25, L27 | Revisits: the earlier lessons' phrases again, Check and Reverse only | | |
| L28–L33 | The phrases behind the class's most-dropped marks, chosen once the mini papers are marked | | |

## What changed and why (the short version)

- **Not chosen as phrases (still taught, on the knowledge cards):** Overflow, Packet and Phishing (in none of these
  12 papers), Query (only as a word in one), DIV (not asked; MOD twice), Bandwidth (once), Virtual memory (3/6, 7
  marks), Colour depth (only inside calculations). Not in these papers does not mean it won't come up.
- **Added, asked in most of these series:** Left shift (every series), Nibble, Character set, Star and Mesh topology, IP and
  MAC address, Penetration testing, Bubble sort, Three constructs, NOT, Data Protection / Computer Misuse Act, IDE.
- **Moved:** Logic error to L18 (validation, test data and errors are taught together there), Authentication to L26.

## Open questions for Nick

- L13: with 3 now a target, it keeps "Ethical issue … is it right?" and takes all three Acts (Copyright added). Is
  the Ethical phrase useful, or drop it?
- (Settled 2026-12-13: L3 keeps four characteristics, "capacity, speed, durability, cost" (Nick); the scheme's
  other two, portability and reliability, still earn marks on the page but aren't in the phrase.)
- (Settled 2026-12-13: the 8-mark Discuss can be on any Paper 1 area, so the revisit lessons and mini papers practise
  it on several areas, not only 1.6: see the plan's Decisions.)

## Past the target of 3 (2026-12-13)

3 became a target, not a limit. These go past it, each asked often or worth many marks:

| Lesson | Added | Why |
|---|---|---|
| L3 | Storage types … magnetic, optical, solid state ★ | 4/6 series |
| L4 | Hexadecimal … base 16 · Kilobyte … 1000 bytes | hex 5/6, 17 marks · units 5/6, 11 marks |
| L6 | Metadata … data about the file · Lossy compression … permanently removes data | images 4/6 · compression 14 marks (Lossless as its Reverse) |
| L7 | The cloud … storage on remote servers | 15 marks |
| L13 | Copyright Act … protects creators' work | legislation 4/6, 19 marks: all three Acts (settles question 2 above) |
| L15 | Decomposition … breaking into smaller parts · Merge sort … split, then merge in order ★ | foundation with abstraction · sorting every series, merge 3 times |
| L16 | Boolean … True or False | data types every series |
| L17 | 2D array … rows and columns | two 6-mark questions (brings L17 up to 3) |
| L18 | Erroneous data … should be rejected ★ | test data 5/6, 20 marks |
| L21 | Interpreter … translates line by line ★ | the other half of compiler vs interpreter, 12 marks |

Lessons now: 3 or fewer in L1, L2, L5, L8–L12, L14, L17, L19, L20, L23, L26; 4 in L3, L7, L13, L16, L18, L21; 5 in L4,
L6, L15 (the heaviest areas: 1.2b is 14% of all marks, 2.1 11%).

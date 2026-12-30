# The Music Room release review · 29 December 2026

## Publication decision · 30 December 2026

The published catalogue contains only ten site originals. Compared each with the [first authored scores](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js). Their complete tunes, variations, chord sequences, metres, tempos and piano options match. Nine have 16 measures. Still Waters at Dusk has eight. Each retains its written final measure. The version inventory is in [reviewed.json](../systems/baseline-music/reviewed.json).

All 44 historical settings from the earlier review are withdrawn pending full verification. That includes the twelve subsequent hymn readings. Their tests remain offline. No historical print pages are approved. This supersedes the release hold for the ten originals only.

## Earlier assessment

Reviewed all 54 catalogue entries in [6886459](https://github.com/QoLImprovements/Baseline-Lifestyle/commit/6886459fde755813f10172923f7cde708f5cc29b). The ten site originals match their [first committed music](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js). The other 44 are historical settings. They include known differences and unresolved comparisons. This review does not certify any of those 44 as an exact edition.

The playable original is the reference for release. Easier levels may simplify it. A printed facsimile does not establish what plays. For a strophic song, distinguish numbered verses from repeats within a verse, alternate endings and optional variants. Do not multiply an entire arrangement by a stanza count until those boundaries are known.

The browser, asset, PHP and Node jobs passed in [Website checks](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/52633496296). These tests check behaviour and internal consistency. A tune-index match below covers only the initial scale degrees, ignoring rhythm and octave. Differences can reflect variants. Historical references are comparison targets and some full scores remain unverified.

## Follow-up changes on the PR

The catalogue below is the comparison record for 6886459. The following changes supersede its descriptions of playback.

- 37 entries now specify stanza totals. Text selections and tune sources can differ. The text selection appears alongside the verse count when supplied. Playing all verses repeats the written musical setting, including its internal returns. No extra passes are chosen by a duration target.
- [The First Nowell](https://www.gutenberg.org/files/72492/72492-h/images/firstnowell.jpg) and [Good King Wenceslas](https://www.gutenberg.org/files/72492/72492-h/images/wenceslas_music.jpg) now use Walter and Broadwood (1922), with 25 and 17 segments respectively. The accompanying practice bass is generated.
- Wrestle On, Jacob has 24 segments including the response from the next page. Gabriel has second-time changes. The Lonesome Valley now leads into both traversals of its second strain with a pickup. Check the boundaries of responses against each text before release.
- The combined Brahms setting includes the piano pickup, two introductory measures and separate vocal line. Five Crane settings now have keyboard parts. Hastings pp. 9, 61 and 62 have second treble lines and pp. 69 and 71 have three parts. The corrected ending of O, Do Not Wake takes the setting to 11 segments including the pickup.
- The Bach bass holds the first note under the second. The Beethoven score includes triplets, ornaments and revised chords. Review the precise pitches, ties, ornaments and octave placement against the facsimiles.
- The practice arrangements remain reductions. The additional parts and text counts still require comparison with the named editions before treating the whole catalogue as an exact reproduction.

The local ABCJS check covered 6,021 combinations of level, instrument, hand, width and verse selection. It checked parsing, bar counts, performed duration and note overruns. It cannot check pitches or authenticate the edition.

## Hymnal follow-up to df28f42

The following instrumental readings replace generated backing at Original piano. The earlier catalogue rows remain a record of the earlier revision.

| Score | Printed source | Playback |
| --- | --- | --- |
| Amazing Grace | [Southern Harmony, New Britain](https://hymnary.org/hymn/SH1835/8) | Three parts, tune in the middle, short returning ending and long final close |
| Jesus Loves Me | [Golden Shower, pp. 68–69](https://hymnary.org/hymn/BGSS1862/68) | E-flat, 2/4, four parts with chorus after every stanza |
| Joyful, Joyful, We Adore Thee | [Gloria, no. 30](https://hymnary.org/hymn/G1916/30) | G major, four parts and Amen |
| Silent Night | [Popular Hymnal, no. 318](https://hymnary.org/hymn/PH1918/318) | 6/8, four parts and two closing Amen bars |
| Hark! The Herald Angels Sing, Dix, Rockingham, Eventide | English Hymnal, [24](https://hymnary.org/hymn/EH1906/24), [39](https://hymnary.org/hymn/EH1906/39), [107](https://hymnary.org/hymn/EH1906/107), [363](https://hymnary.org/hymn/EH1906/363) | Four parts, with the first four measures of Dix repeated inside each stanza |
| Old Hundredth, St Anne, God Save the King, Adeste Fideles | English Hymnal, [365](https://hymnary.org/hymn/EH1906/365), [450](https://hymnary.org/hymn/EH1906/450), [560](https://hymnary.org/hymn/EH1906/560), [614](https://hymnary.org/hymn/EH1906/614) | Main four-part readings with the Amen at the end of the selection |

Keep the text counts selected on this branch. For example Silent Night uses three Young stanzas with the music on a page showing four, and Dix uses the Pierpoint text count with a tune printed under As with Gladness. These are keyboard readings. Complementary partial measures may share a bar. Verse-specific choir unison, separate organ pedals, optional alternative harmonisations, the optional soft chorus reprise and expressive tempo changes are not performed separately. Check inner pitches, ties and voice leading by ear and against the scans before claiming note-for-note fidelity. The broader catalogue checks above still apply.

## Catalogue at 6886459

Bar counts are stored segments before verse expansion, counting pickups and short final bars separately. The verse column records explicit playback counts. A dash means the player uses the supplied form once.

| Title and reference | Bars | Verses | Evidence and remaining checks |
| --- | ---: | ---: | --- |
| [Amazing Grace](https://hymnary.org/hymn/SH1835/8) · [Tune](https://hymnary.org/tune/new_britain) | 17 | 6 | Six stanzas match the text and the opening matches New Britain. The practice bass does not establish the original vocal parts. |
| [Jesus Loves Me](https://hymnary.org/hymn/BGSS1862/68) · [Tune](https://hymnary.org/tune/jesus_loves_me_bradbury) | 16 | — | The opening diverges from the Bradbury tune index within 15 notes. Check the 1862 score before correcting a possible variant. Only one verse and refrain are encoded. |
| [Joyful, Joyful, We Adore Thee](https://hymnary.org/hymn/G1916/30) · [Tune](https://hymnary.org/tune/hymn_to_joy_beethoven) | 16 | — | The opening matches Hymn to Joy. One 16-bar setting is present. Verify all stanzas and the harmonisation in Gloria no. 30. |
| [Silent Night](https://hymnary.org/hymn/PH1918/318) · [Tune](https://hymnary.org/tune/stille_nacht_gruber) | 24 | — | The opening differs from the Stille Nacht index at note 15. Check the 1918 setting and its stanza count. |
| [Raise a Song at Daybreak](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Carry the Light](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Morning at the River](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Bells Across the Valley](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [The Lantern in the Snow](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [All the Hills Shall Sing](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Open Gates](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Still Waters at Dusk](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 8 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [A Shelter in the Rain](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [Evening Benediction](https://github.com/QoLImprovements/Baseline-Lifestyle/blob/0761ad06e885810ccfb587dfc591bcc0c06986cc/systems/baseline-music/js/hymns.js) | 16 | — | The melody, variations, chords, metre and tempo match the first committed version. |
| [All People That on Earth Do Dwell](https://hymnary.org/hymn/EH1906/365) · [Tune](https://hymnary.org/tune/old_hundredth_bourgeois) | 8 | — | Opening matches Old Hundredth. One pass only. Check all verses and parts of English Hymnal no. 365. |
| [O God, Our Help in Ages Past](https://hymnary.org/hymn/EH1906/450) · [Tune](https://hymnary.org/tune/st_anne_croft) | 9 | — | The St Anne opening matches. Only one verse of no. 450 is encoded. |
| [When I Survey the Wondrous Cross](https://hymnary.org/hymn/EH1906/107) · [Tune](https://hymnary.org/tune/rockingham_miller) | 13 | — | The Rockingham opening matches. Only one verse of no. 107 is encoded. |
| [Abide with Me](https://hymnary.org/hymn/EH1906/363) · [Tune](https://hymnary.org/tune/eventide_monk) | 16 | — | The Eventide opening matches. One pass only. Verify the remaining text and harmonisation of no. 363. |
| [O Come, All Ye Faithful](https://hymnary.org/hymn/EH1906/614) · [Tune](https://hymnary.org/tune/adeste_fideles) | 21 | — | The index identifies Adeste Fideles at no. 614. Verify the verse order, refrain and parts against the score. |
| [Hark! The Herald Angels Sing](https://hymnary.org/hymnal/EH1906) · [Tune](https://hymnary.org/tune/mendelssohn_mendelssohn) | 20 | — | The opening matches Mendelssohn. One pass is present. Confirm the exact numbered edition and all stanzas. |
| [The First Nowell](https://upload.wikimedia.org/wikipedia/commons/8/83/Christmas_carols_new_and_old_%28IA_chricarolsn00bram%29.pdf) · [Tune](https://hymnary.org/tune/the_first_nowell) | 24 | — | The 1871 collection gives six stanzas with refrain. There is one pass and the opening differs from the tune index at note 14. Verify the melody before expanding. |
| [Good King Wenceslas](https://upload.wikimedia.org/wikipedia/commons/8/83/Christmas_carols_new_and_old_%28IA_chricarolsn00bram%29.pdf) · [Tune](https://hymnary.org/tune/tempus_adest_floridum) | 16 | — | The collection gives five stanzas with changing solo and chorus assignments. The player has one pass. |
| [Away in a Manger](https://hymnary.org/tune/mueller_murray) · [Tune](https://hymnary.org/tune/mueller_murray) | 17 | — | The opening matches Mueller. The credit conflates the 1885 text with Murray’s 1887 setting. Verify the two original stanzas and parts in the latter. |
| [Joy to the World](https://hymnary.org/tune/antioch_mason) · [Tune](https://hymnary.org/tune/antioch_handel) | 14 | — | The Antioch opening matches. The linked tune page alone does not verify the 1848 edition, parts or verses. |
| [God Save the King](https://hymnary.org/hymn/EH1906/560) · [Tune](https://hymnary.org/tune/america_thesaurusmusicus) | 16 | — | The opening matches the anthem tune. One pass is present. Verify verses and harmony in no. 560. |
| [For the Beauty of the Earth](https://hymnary.org/hymn/EH1906/39) · [Tune](https://hymnary.org/tune/dix_kocher) | 12 | — | No. 39 pairs Dix with As with gladness men of old. It confirms the tune only. Identify the intended text edition and verse count. |
| [Für Elise](https://s9.imslp.org/files/imglnks/usimg/e/ed/IMSLP103834-PMLP14377-Beethoven-WoO.059nohl1867.pdf) | 126 | — | The interactive versions simplify ornamentation, runs and chords. The six read-only Nohl pages are separate from playback. |
| [Prelude in C major](https://imslp.org/wiki/Das_wohltemperierte_Klavier_I,_BWV_846-869_(Bach,_Johann_Sebastian)) | 35 | — | The 35-bar structure is present. The piano edition explicitly simplifies bass holds. Verify lower voices and ties against the 1866 score. |
| [Lullaby, Lullaby](https://www.gutenberg.org/files/42612/42612-h/images/007.png) | 12 | 2 | Two stanzas. Both treble lines are present in the duet. Compare articulation and the intended original setting separately from generated bass levels. |
| [Sleep, Baby, Sleep](https://www.gutenberg.org/files/42612/42612-h/images/008.png) | 11 | 4 | Four stanzas. Both treble lines are present in the duet. The printed parts are the comparison point for the original setting. |
| [Hushaby](https://www.gutenberg.org/files/42612/42612-h/images/009.png) | 9 | 4 | Four stanzas are represented. The scan has a second line of music that the generated accompaniment does not preserve. |
| [Softly in the Cradle Lie](https://www.gutenberg.org/files/42612/42612-h/images/011.png) | 9 | 3 | Three stanzas. Check the second system’s internal pickup and final phrase against p. 11. The equal total duration cannot settle the rhythm. |
| [O, Do Not Wake](https://www.gutenberg.org/files/42612/42612-h/images/012.png) | 12 | 3 | Three stanzas. The last line of the scan and the encoded ending differ in rhythm. Recheck the closing repetition against p. 12. |
| [Lavender’s Blue](https://www.gutenberg.org/files/25418/25418-h/images/lavender.jpg) | 8 | 3 | Three stanzas. The printed 3/8 has been changed to 3/4 with doubled note values. The engraved piano part is absent. |
| [Here We Go Round the Mulberry Bush](https://www.gutenberg.org/files/25418/25418-h/images/mulberrymusic.jpg) | 16 | — | Both strains are present. The printed piano accompaniment is replaced by practice bass. |
| [Hickory Dickory Dock](https://www.gutenberg.org/files/25418/25418-h/images/dickory.jpg) | 8 | — | Eight bars reach the printed ending. The original piano accompaniment and chordal upper notes are not fully encoded. |
| [Three Blind Mice](https://www.gutenberg.org/files/25418/25418-h/images/threeblindmice.jpg) | 12 | — | Twelve bars reach the printed ending. The original chord voicing and accompaniment are missing. |
| [Oranges and Lemons](https://www.gutenberg.org/files/25418/25418-h/images/oranges.jpg) | 32 | — | The return and coda are present. The printed lower staff is not preserved. |
| [Roll, Jordan, Roll](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=51) | 33 | — | Three numbered verses plus section repeats and a printed variant. The arrangement expands repeats only. Check the variant separately. |
| [Jehovah, Hallelujah](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=52) | 33 | — | Both repeated sections are represented. Confirm note lengths and the pickup to the response before certification. |
| [I Hear from Heaven Today](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=52) | 25 | — | Five numbered verses. The response repeats, but only one verse is encoded. |
| [Blow Your Trumpet, Gabriel](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=53) | 33 | — | Two numbered verses. The score gives second-time notes and a separate Virginia version. Reconcile the main setting’s second pass before adding any repetition. |
| [Pleyel’s Hymn](https://www.gutenberg.org/files/42612/42612-h/images/043.png) | 16 | 3 | Three stanzas are represented. Check dotted rhythms and rests against p. 43. The generated bass is a practice addition. |
| [Now I Lay Me Down](https://www.gutenberg.org/files/42612/42612-h/images/061.png) | 8 | — | The edition supplies separate night and morning texts and a lower staff. The player has one melody pass with generated bass. |
| [The Sun Hath Gone to Rest](https://www.gutenberg.org/files/42612/42612-h/images/062.png) | 9 | 3 | Three stanzas of two phrases. The printed lower voice is missing from playback. |
| [And Now the Day Is Ending](https://www.gutenberg.org/files/42612/42612-h/images/066.png) | 17 | 3 | Three eight-line stanzas. Check the internal half-bar division and accidentals against p. 66. |
| [The Lord’s Prayer](https://www.gutenberg.org/files/42612/42612-h/images/069.png) | 13 | 3 | Three stanzas. The second treble and bass are absent from the three-part setting. |
| [Hosanna](https://www.gutenberg.org/files/42612/42612-h/images/072.png) | 19 | 4 | Four stanzas and the first repeat are present. Recheck the repeat boundary and cadence against p. 72. |
| [Wiegenlied · Brahms’ Lullaby](https://ks15.imslp.org/files/imglnks/usimg/a/a0/IMSLP81910-PMLP22223-Brahms_Werke_Band_24_Breitkopf_JB_148_Op_49_filter.pdf#page=10) | 17 | — | Two text lines under the vocal staff, a piano lead-in, ornamentation and a final repeat. The player begins at the vocal pickup, omits grace notes and has one verse with practice bass. |
| [Praise, Member](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=54) | 32 | — | Four numbered verses. Section repeats are present but the complete stanza sequence is missing. |
| [Wrestle On, Jacob](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=54) | 21 | — | Six numbered verses across printed pp. 4–5. The encoded repeated sections do not cover the full text. |
| [The Lonesome Valley](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=55) | 24 | — | Four numbered verses and a printed variant. Verify the response and variant separately from the repeated sections. |
| [Children, Listen](https://www.gutenberg.org/files/42612/42612-h/images/071.png) | 12 | 3 | Three stanzas. Only the upper voice is represented from a three-part setting. |
| [Creation](https://www.gutenberg.org/files/42612/42612-h/images/041.png) | 13 | 2 | Two stanzas. The two short pickups are present. Verify the final slur and full rhythm against p. 41. |

## Edition notes

- [Hastings, The Mother’s Nursery Songs (1835)](https://www.gutenberg.org/files/42612/42612-h/42612-h.htm) includes the stanza texts alongside the page images. The printed vocal parts and the player’s practice bass serve different roles.
- [Allen, Ware and Garrison (1867)](https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page=51) gives nos. 1–7 on printed pages 1–5. No. 6 continues onto the next page. Separate alternative versions from the principal reading.
- [Murray’s Mueller](https://hymnary.org/tune/mueller_murray) dates from 1887. A text publication date alone cannot identify the music.

# 06 NLU, languages, number words
- Languages: hi (default), hinglish, en, mr, gu, bn, ta, te. Users code-switch within a sentence and use Devanagari or Roman script.
- Build `lib/text.js` with: lowercase/NFC normalise, strip punctuation, collapse spaces, Devanagari<->Roman transliteration map for common product words, unit synonyms (kilo/kg/किलो/किग्रा, gram/ग्राम, litre/लीटर, packet/पैकेट, dozen/दर्जन, peti/पेटी...), number-word parser for hi/mr/gu/bn/ta/te basics (ek..das, bees, tees, pachas, sau, dedh=1.5, dhai/dhaai=2.5, sawa=1.25, paune=0.75, aadha=0.5) and Devanagari digits.
- This parser is a SAFETY NET and test oracle; the LLM does the primary interpretation, but the backend re-checks that the LLM's qty is consistent with number words found in the transcript. Mismatch -> clarification.
- Research task (web-research skill): verify number-word lists for each language and write them to `docs/research/number-words.md` before coding the parser.
- Aliases: owners can add aliases ("maggi" -> "Maggi Noodles 70g"); the interpreter prefers shop aliases over LLM guesses.

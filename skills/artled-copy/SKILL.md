---
name: artled-copy
description: Anti-AI-writing rules for any text an agent writes or edits: website and app copy, headlines, buttons, error messages, emails, READMEs, docs and posts. Removes the patterns that make text read as AI-generated (em dashes, buzzwords like unlock and seamless, "it's not just X, it's Y", rule-of-three padding, fake stats, chatbot closers) without stripping the voice, and never invents facts. Use whenever writing or rewriting prose, or when the user says text "sounds like AI".
---

# artled-copy

Rules for words people will read. Every rule has the same shape: the pattern, why it reads as machine-made,
and the fix. Two rules sit above all of them:

1. **Never invent a fact.** A rewrite adds no name, number, date, quote, customer or claim that is not in
   the source or supplied by the user. If a sentence needs a real detail to work, ask for it or write the
   plain version without it.
2. **Keep the voice.** Text with every pattern removed and no personality left is as obviously machine-made
   as text full of them. When the user supplies a voice, keep it.

Before the first edit, say once: `artled-copy active.`

## T1 to T20

**T1 No em dashes.** The single most recognised tell. Use a full stop, comma, colon or parentheses.
<!-- artled-audit-ignore-start: the em dash below is the example of what to remove -->
> Before: Fast — and it stays fast. After: Fast, and it stays fast.
<!-- artled-audit-ignore-end -->

**T2 No empty vocabulary.** unlock, elevate, empower, delve, leverage, seamless, robust, cutting-edge,
next-level, game-changer, revolutionary, transformative, journey, landscape, testament, showcase,
supercharge, effortless, intelligent, ultimate, powerful, AI-powered (unless the buyer is choosing an AI
model). Say what it does.
> Before: Unlock seamless collaboration. After: Edit the same draft with your team.

**T3 No significance inflation.** "The future of", "a new era", "a pivotal moment". State the concrete change.

**T4 No unnamed proof.** "Trusted by thousands", "industry-leading", "experts say". Name a real source or cut it.

**T5 No negative parallelism.** "It's not just X, it's Y", "Not only X but Y", tacked-on "no guessing".
> Before: It's not just a forecast, it's peace of mind. After: The forecast picks your best two hours.

**T6 Real list lengths.** Lists have as many items as the content has. A forced trio is a rhythm tell.

**T7 No staccato drama.** A run of fragments for a fake punchline ("No templates. No limits. No fear.").
One sentence instead.

**T8 No theatrical takeaways.** "Read that again", "Let that sink in", "Here's the thing", "The bottom
line:". Let the claim stand.

**T9 No signposting.** "Let's dive in", "In this article we'll explore". Start with the content.

**T10 No temporal runway.** "In today's fast-paced world". Start with the subject.

**T11 No chatbot residue.** "I hope this helps", "Great question", "Let me know if". Delete.

**T12 Name the actor.** Prefer "We rewrote the pricing page" to "The pricing page was rewritten", unless
the actor is unknown or irrelevant.

**T13 Objects do not think.** "The dashboard understands", "the data tells us". Say what it shows.

**T14 No aphorism formulas.** "X is the language of Y", "X is the currency of Z". State the precise point.

**T15 One word for one thing.** Do not cycle synonyms (user, customer, member, client) for the same person.

**T16 No caps for emphasis, no bold everywhere.** Write the emphasis into the sentence. Sentence case for
headings and buttons.

**T17 No hedging stacks.** "May potentially help to somewhat improve". Commit or cut.

**T18 Buttons name the action.** Verb plus object, 2 to 4 words: "Check tomorrow's swell", "Export as PDF".
Never "Get Started", "Learn More", "Submit" by default.

**T19 Errors say what happened and what to do.** "We couldn't reach the forecast. Try again in a minute."
Not "Something went wrong" or "Error 500".

**T20 End on the last fact.** No generic positive conclusion ("Exciting times ahead!").

## Lengths for interfaces

| Element | Length |
|---|---|
| Hero headline | 3 to 6 words |
| Hero sub | one sentence, under 20 words |
| Section headline | 2 to 5 words |
| Card or FAQ answer | one or two sentences |
| Button | 2 to 4 words |
| Empty state | one sentence on why, one action |
| Error | what happened, then what to do |

## Signs of a human writer (keep these)

Specific odd details, a real opinion, mixed feelings, varied sentence length, a real aside in parentheses,
a joke that only this product could make.

## Check before delivering

1. Search the text for the em dash character and every word in T2. Zero hits.
2. Read the headline aloud. Over five seconds: cut.
3. Could the sub describe a competitor? Make it specific.
4. Every number, name and quote: where did it come from? No source, no number.
5. Report the result in one line per rule that applied: `T1 PASS`, `T5 FIXED: hero sub`.

Origins: adapted from the copywriting rules of antislop (MIT); see `CREDITS.md` in the repository.

# Hooks (≥5)
1. "Here's the receipt for a hundred dollars of VOO."
2. **"You put a hundred dollars into VOO. Here's your receipt."** ← picked: "you" + action + an object promised. The frame-0 receipt header shows the value before the audio.
3. "Where does a hundred dollars in VOO actually go?"
4. "One purchase. Five hundred companies. Here's the receipt."
5. "If VOO printed a receipt, it would look like this."
6. "Your hundred dollars didn't buy one thing. It bought this."

## Voice takes
- Take 1 (speed 1.03, no break tags) was clean but rushed, about 20 ms between sentences. I kept it and added 0.15–0.30 s pauses at 9 sentence ends myself (6 ms fades, no extra credits). Result: 27.3 s.
- Take 2 (speed 1.0 with SSML `<break>` tags) was rejected. The breaks produced garbage sounds ("sorry", "seeing salt", "EO") → `rejected/`. Lesson: don't use break tags with this voice. Pause in post instead.

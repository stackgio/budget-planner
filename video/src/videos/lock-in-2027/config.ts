/**
 * ─────────────────────────────────────────────────────────────
 *  EDIT ME — everything you are likely to tweak lives here.
 *  Then re-render:  bash src/videos/lock-in-2027/build.sh
 * ─────────────────────────────────────────────────────────────
 */
export const CONFIG = {
	/** Hook headline. Lines break automatically and each one is fitted to the safe width. */
	hookText: 'HOURS LEFT. LOCK IN.',
	/** Main accent: reticle, clock hand, emphasis words. */
	accentColor: '#F59E0B',
	/** Second accent: "win" moments only (checks, 100%, lock shut). */
	accentColor2: '#D9F99D',
	background: '#07080C',
	/** All motion is written in seconds, so 30 / 60 / 120 all work. */
	fps: 60,
	/** Seconds. Never goes below the voiceover length (49.633 s). Longer = more air before the loop. */
	loopDuration: 49.6333,
	/** What the countdown reads on frame 0 (HH:MM:SS). Set it to match when you post. */
	countdownStart: '03:00:00',
	/** Word-by-word captions on beats where the graphics don't already show every word. */
	captions: true,
	/** SFX level under the voice (0 = off). */
	sfxVolume: 0.8,
	/** Punchline shake strength (0 = off). */
	shake: 1,
	/** Graphics land this many seconds before the word starts. */
	visualLead: 0.05,
	/** Shift a beat's cut earlier (-) or later (+), in seconds. */
	beatNudge: {noise: 0, reality: 0, stack: 0, friction: 0, integrity: 0, year: 0, identity: 0, comment: 0, share: 0},
};

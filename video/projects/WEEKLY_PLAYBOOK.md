# Stack With Gio — weekly trial video playbook

Every week, make ONE new trial video for Instagram + Facebook Reels and deliver it with a caption. Steps:

1. **Read your own numbers (Windsor.ai).** `get_data` on `instagram` and `facebook_organic` for `last_30d` (the trial plan only allows 30 days).
   - IG fields: timestamp, media_caption, media_views, media_reach, media_saved, media_shares, media_reel_avg_watch_time, media_reel_skip_rate
   - FB fields: created_time, reels_description, fb_reels_total_plays, post_video_avg_time_watched, post_video_social_actions_share, post_video_followers
   - Check how last week's trial did (see `projects/*/POST.md` for the newest one) and note it in the new POST.md.
2. **Look online.** Web search for what's trending in beginner investing and ETFs this week, plus outlier Reels/TikToks (vidIQ outlier search when it has credits).
3. **Pick the topic.** Follow what wins on this account: plain-English "what you're actually buying" ETF explainers, comparisons and tier lists with real or clearly labelled example math. Audience: mostly men 25-54. Avoid pure motivation and generic compounding.
4. **Write the script** with the `stackgio-storytelling` skill (hook with a visual on frame 0, BUT/SO turns, a shareable last line, send-to-a-friend or comment prompt). Verify every real-world fact at the source.
5. **Voice:** ElevenLabs "Stack voice" (`xwJCF4OpyrvnHPQlIyZD`) through api.elevenlabs.io (the proxy injects the key). Make an `eleven_v3` take and an `eleven_multilingual_v2` take (stability 0.38, style 0.3, speed 1.04). Run speech-to-text on both (`scribe_v1`) to catch mispronunciations, then pick the most natural clean take. Polish: `highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9`, 48 kHz WAV.
6. **Build and render** with the `/motion` skill (`.claude/skills/motion/SKILL.md`): ingest, transcribe, scenes keyed to word cues, render, QC. Change at least 3 visual choices vs. the last 3 videos.
7. **QC lessons:** never use `NumberCounter` for values that sit just under a round number (it draws 9,975 as 10,975 while rolling); show exact amounts as text. Never let springs overshoot dollar values; ease with `prog`.
8. **Deliver:** commit and push to the working branch, send the MP4 to Gio, and write `projects/<slug>/POST.md` (why this topic, IG + FB captions, sources, what to watch).

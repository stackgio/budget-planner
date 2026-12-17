# Windsor fields that work (verified 2026-12-17)

## instagram (account 17841435438181264), date_preset "last_30dT" (trial max)
date, timestamp, media_id, media_type, media_product_type, media_permalink, media_caption,
media_views, media_reach, media_like_count, media_comments_count, media_shares, media_saved,
media_reel_avg_watch_time (ms), media_reel_skip_rate (3-sec skip, lower = better), media_reel_total_watch_time (ms)
- DO NOT request media_reposts (errors for this Instagram-Login account).
- Account level (daily): views, reach, follower_count (new followers/day, last 30 d), reach_non_followers, views_non_followers, shares, saves.
- Comments text: comment_text, comment_timestamp, media_id (date range selects by post date).

## facebook_organic (account 805982039254497), date_preset "last_30dT"
created_time, reels_permalink_url, reels_description, length (s), blue_reels_play_count (plays),
fb_reels_replay_count, post_video_avg_time_watched (ms, incl. replays), post_video_followers,
post_video_social_actions_share, post_video_social_actions_comment, post_video_total_reactions, post_video_view_time (ms)
- video_post_impressions_unique returned 0 for every reel: ignore.

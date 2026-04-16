# Sound placeholders

This directory is reserved for the audio assets used at runtime. Replace with
real audio files before shipping. Expected files (expo-av compatible, .mp3 or .wav):

- `cannon-fire.mp3` - main gun discharge
- `torpedo-launch.mp3` - destroyer torpedo
- `hit.mp3` - projectile impact
- `sink.mp3` - ship sinking / explosion
- `ambient-ocean.mp3` - looping ocean ambience
- `victory-sting.mp3` - post-match victory jingle
- `defeat-sting.mp3` - post-match defeat jingle

Until these are added, the game runs silently. See `expo-av` docs on how to
load and play these files from `src/assets/sounds/`.

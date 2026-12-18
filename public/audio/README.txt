Drop Ahmed Gibreel's real voice-over demo audio files (.mp3 or .wav) into this folder.

Example:
  public/audio/commercial-ar.mp3
  public/audio/documentary-ar.mp3
  public/audio/corporate-en.mp3

Then add `audioUrl: '/audio/commercial-ar.mp3'` (and update `durationSec`) on each track inside:
  src/data/portfolioData.ts

Until a real audio file is linked, the portfolio plays a built-in studio preview tone so the interactive 3D ON AIR sign, Mic LED, DAW monitor, and Mini Audio Player work seamlessly out of the box.

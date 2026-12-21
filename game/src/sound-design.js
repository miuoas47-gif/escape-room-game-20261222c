/* sound-design.js — WebAudio one-shots: clicks, buzzes, chimes and the dawn chord */

var audioContext = null;
var soundMuted = false;

function ensureAudioContext() {
  if (!audioContext && typeof window !== "undefined" && window.AudioContext) audioContext = new window.AudioContext();
  if (audioContext && audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, seconds, type, delay, volume) {
  var ctx = ensureAudioContext();
  if (!ctx || soundMuted) return;
  var osc = ctx.createOscillator(), gain = ctx.createGain(), at = ctx.currentTime + (delay || 0);
  osc.type = type || "sine"; osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume || 0.12, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(at); osc.stop(at + seconds + 0.02);
}

function playSound(kind) {
  if (soundMuted) return;
  if (kind === "click") playTone(660, 0.07, "triangle");
  else if (kind === "pickup") { playTone(523, 0.12, "triangle"); playTone(784, 0.16, "triangle", 0.09); }
  else if (kind === "reject") { playTone(160, 0.25, "sawtooth", 0, 0.07); playTone(140, 0.3, "sawtooth", 0.12, 0.07); }
  else if (kind === "unlock") { playTone(392, 0.16, "triangle"); playTone(587, 0.2, "triangle", 0.12); playTone(880, 0.34, "sine", 0.24); }
  else if (kind === "dial") playTone(240, 0.09, "square", 0, 0.05);
  else if (kind === "snip") { playTone(1200, 0.05, "square", 0, 0.05); playTone(900, 0.06, "square", 0.07, 0.05); }
  else if (kind === "escape") [262, 330, 392, 523, 659, 784].forEach(function (f, i) { playTone(f, 0.7, "triangle", i * 0.14, 0.13); });
}

function toggleSound() {
  soundMuted = !soundMuted;
  var button = document.getElementById("sound-button");
  if (button) button.innerHTML = (soundMuted ? "🔇 Muted " : "🔊 Sound ") + "<kbd>M</kbd>";
  if (!soundMuted) playSound("click");
  return soundMuted;
}

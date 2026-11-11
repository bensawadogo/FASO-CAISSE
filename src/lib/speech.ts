/**
 * Lecture à voix haute avec la meilleure voix française disponible sur l'appareil.
 *
 * Limite connue : la qualité dépend du téléphone. Les voix "réseau" / "neurales" (Google, Microsoft Natural)
 * sont bien meilleures que les voix de base. La vraie solution (voix enregistrées, hors ligne) est décrite dans
 * CLAUDE.md → "Langues locales et voix".
 */

let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const now = synth.getVoices();
    if (now.length > 0) return resolve(now);
    const done = () => resolve(synth.getVoices());
    synth.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500); // certains Android n'envoient jamais l'événement
  });
  return voicesReady;
}

function score(v: SpeechSynthesisVoice, wanted: string): number {
  let s = 0;
  const name = v.name.toLowerCase();
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (lang === wanted.toLowerCase()) s += 50;
  else if (lang.startsWith(wanted.slice(0, 2).toLowerCase())) s += 30;
  else return -1;
  if (/natural|neural|online/.test(name)) s += 40; // voix neurales Microsoft
  if (/google/.test(name)) s += 30; // voix Google d'Android / Chrome
  if (!v.localService) s += 10; // voix réseau, souvent meilleure
  if (/compact|espeak|robot/.test(name)) s -= 40;
  return s;
}

export async function pickVoice(lang: 'fr' | 'en'): Promise<SpeechSynthesisVoice | null> {
  const wanted = lang === 'en' ? 'en-US' : 'fr-FR';
  const voices = await loadVoices();
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const sc = score(v, wanted);
    if (sc > bestScore) {
      best = v;
      bestScore = sc;
    }
  }
  return best;
}

export async function speak(text: string, lang: 'fr' | 'en' = 'fr'): Promise<void> {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = await pickVoice(lang);
    // Phrases courtes, lues une par une : bien plus naturel qu'un long bloc.
    const parts = text
      .split(/(?<=[.!?])\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    for (const part of parts) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice?.lang ?? (lang === 'en' ? 'en-US' : 'fr-FR');
      if (voice) u.voice = voice;
      u.rate = 0.88;
      u.pitch = 1;
      synth.speak(u);
    }
  } catch {
    /* pas de voix disponible : on ignore */
  }
}

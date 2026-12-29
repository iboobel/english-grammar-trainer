import { useEffect, useState } from 'react';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

/** Voices that work offline come first. */
function find(): SpeechSynthesisVoice | undefined {
  const british = (synth?.getVoices() ?? []).filter((v) => v.lang.replace('_', '-') === 'en-GB');
  return british.find((v) => v.localService) ?? british[0];
}

/** Returns a function that reads English aloud, or null when the device has no British voice. */
export function useBritishVoice(): ((text: string) => void) | null {
  const [voice, setVoice] = useState(find);
  useEffect(() => {
    // Browsers load the list of voices late.
    const update = () => setVoice(find());
    update();
    synth?.addEventListener?.('voiceschanged', update);
    return () => {
      synth?.removeEventListener?.('voiceschanged', update);
      synth?.cancel();
    };
  }, []);

  if (!synth || !voice) return null;
  return (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = 'en-GB';
    utterance.rate = 0.9;
    synth.cancel();
    synth.speak(utterance);
  };
}

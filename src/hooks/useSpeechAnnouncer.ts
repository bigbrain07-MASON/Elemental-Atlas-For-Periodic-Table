import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChemicalElement } from '../data/elements';
import { formatSpeechText, pickPreferredVoice } from '../utils/periodic';
import { soundEngine } from '../utils/soundEngine';

export interface SpeakElementOptions {
  immediate?: boolean;
  bypassMute?: boolean;
  mode?: 'hover' | 'pin';
}

export interface SpeechAnnouncerState {
  isSupported: boolean;
  isAudioSupported: boolean;
  hasVoices: boolean;
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  includeAtomicNumber: boolean;
  setIncludeAtomicNumber: (include: boolean) => void;
  lastSpokenName: string | null;
  lastTonedName: string | null;
  isSpeaking: boolean;
  needsInteractionHint: boolean;
  speakElement: (element: ChemicalElement, options?: SpeakElementOptions) => void;
  playUiCue: (kind: 'filter' | 'clear' | 'enable') => void;
  stopSpeaking: () => void;
  resetLastSpoken: () => void;
}

export function useSpeechAnnouncer(): SpeechAnnouncerState {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const isAudioSupported = soundEngine.isSupported();

  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [hasVoices, setHasVoices] = useState<boolean>(() =>
    isSupported ? window.speechSynthesis.getVoices().length > 0 : false
  );
  const [includeAtomicNumber, setIncludeAtomicNumber] = useState<boolean>(false);
  const [lastSpokenName, setLastSpokenName] = useState<string | null>(null);
  const [lastTonedName, setLastTonedName] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [needsInteractionHint, setNeedsInteractionHint] = useState<boolean>(false);

  const lastSpokenAtomicRef = useRef<number | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const delayedSpeakTimerRef = useRef<number | null>(null);
  const speakingWatchdogRef = useRef<number | null>(null);
  const hasUserGestureRef = useRef<boolean>(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechSeqRef = useRef<number>(0);
  const pendingBlockedElementRef = useRef<ChemicalElement | null>(null);
  const voiceEnabledRef = useRef<boolean>(voiceEnabled);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  voiceEnabledRef.current = voiceEnabled;
  soundEnabledRef.current = soundEnabled;

  // Keep OS speech voices synced asynchronously (Chrome/Edge populate via voiceschanged)
  useEffect(() => {
    if (!isSupported) return;

    const syncVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      voicesRef.current = voices;
      setHasVoices(voices.length > 0);
    };

    syncVoices();
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
    };
  }, [isSupported]);

  const clearSpeakingWatchdog = useCallback(() => {
    if (speakingWatchdogRef.current !== null) {
      window.clearTimeout(speakingWatchdogRef.current);
      speakingWatchdogRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (delayedSpeakTimerRef.current !== null) {
      window.clearTimeout(delayedSpeakTimerRef.current);
      delayedSpeakTimerRef.current = null;
    }
    clearSpeakingWatchdog();
    speechSeqRef.current += 1;
    activeUtteranceRef.current = null;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [clearSpeakingWatchdog, isSupported]);

  const resetLastSpoken = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    lastSpokenAtomicRef.current = null;
  }, []);

  const speakNow = useCallback(
    (element: ChemicalElement, allowRetryAfterCancel = false) => {
      if (!isSupported) {
        return;
      }

      const phrase = formatSpeechText(element, includeAtomicNumber);

      const dispatchUtterance = () => {
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          if (voicesRef.current.length === 0) {
            const latestVoices = window.speechSynthesis.getVoices();
            if (latestVoices.length > 0) {
              voicesRef.current = latestVoices;
              setHasVoices(true);
            }
          }

          const utterance = new SpeechSynthesisUtterance(phrase);
          const preferredVoice = pickPreferredVoice(voicesRef.current);
          if (preferredVoice) {
            utterance.voice = preferredVoice;
            utterance.lang = preferredVoice.lang;
          } else {
            utterance.lang = 'en-US';
          }
          utterance.rate = 1.0;
          utterance.pitch = 1.0;

          const seqId = ++speechSeqRef.current;
          // Retain reference to prevent Chrome/Safari garbage collection before onend
          activeUtteranceRef.current = utterance;

          utterance.onstart = () => {
            if (speechSeqRef.current !== seqId) return;
            setIsSpeaking(true);
            setNeedsInteractionHint(false);
            setLastSpokenName(element.name);
            pendingBlockedElementRef.current = null;
            clearSpeakingWatchdog();
            speakingWatchdogRef.current = window.setTimeout(() => {
              speakingWatchdogRef.current = null;
              if (speechSeqRef.current === seqId) {
                setIsSpeaking(false);
                if (activeUtteranceRef.current === utterance) {
                  activeUtteranceRef.current = null;
                }
              }
            }, 6000);
          };

          utterance.onend = () => {
            if (speechSeqRef.current !== seqId) return;
            clearSpeakingWatchdog();
            setIsSpeaking(false);
            if (activeUtteranceRef.current === utterance) {
              activeUtteranceRef.current = null;
            }
          };

          utterance.onerror = (event) => {
            if (speechSeqRef.current !== seqId) return;
            clearSpeakingWatchdog();
            setIsSpeaking(false);
            if (activeUtteranceRef.current === utterance) {
              activeUtteranceRef.current = null;
            }
            if (event.error === 'interrupted' || event.error === 'canceled') {
              return;
            }
            if (event.error === 'not-allowed' && !hasUserGestureRef.current) {
              pendingBlockedElementRef.current = element;
              setNeedsInteractionHint(true);
            }
          };

          window.speechSynthesis.speak(utterance);
        } catch {
          clearSpeakingWatchdog();
          setIsSpeaking(false);
        }
      };

      const isBusy =
        window.speechSynthesis.speaking || window.speechSynthesis.pending;

      if (isBusy) {
        window.speechSynthesis.cancel();
        if (allowRetryAfterCancel) {
          // Small gap prevents Chrome from dropping an utterance queued in the same tick as cancel()
          if (delayedSpeakTimerRef.current !== null) {
            window.clearTimeout(delayedSpeakTimerRef.current);
          }
          delayedSpeakTimerRef.current = window.setTimeout(() => {
            delayedSpeakTimerRef.current = null;
            dispatchUtterance();
          }, 20);
          return;
        }
      }

      dispatchUtterance();
    },
    [clearSpeakingWatchdog, includeAtomicNumber, isSupported]
  );

  // Unlock Web Audio and speech on first real user gesture anywhere in the app
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const markGesture = () => {
      const wasUnlocked = hasUserGestureRef.current;
      hasUserGestureRef.current = true;
      setNeedsInteractionHint(false);
      void soundEngine.unlock();

      if (!wasUnlocked && pendingBlockedElementRef.current) {
        const queued = pendingBlockedElementRef.current;
        const seqAtGesture = speechSeqRef.current;
        pendingBlockedElementRef.current = null;
        window.setTimeout(() => {
          // Only replay if no explicit click speech occurred since pointerdown/keydown
          if (voiceEnabledRef.current && speechSeqRef.current === seqAtGesture) {
            speakNow(queued, true);
          }
          if (soundEnabledRef.current) {
            void soundEngine
              .playElementChime(queued.number, queued.category, 'hover', true)
              .then((played) => {
                if (played) setLastTonedName(queued.name);
              });
          }
        }, 40);
      }
    };

    window.addEventListener('pointerdown', markGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', markGesture, {
      capture: true,
      passive: true,
    });
    return () => {
      window.removeEventListener('pointerdown', markGesture, { capture: true });
      window.removeEventListener('keydown', markGesture, { capture: true });
    };
  }, [speakNow]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      if (delayedSpeakTimerRef.current !== null) {
        window.clearTimeout(delayedSpeakTimerRef.current);
      }
      clearSpeakingWatchdog();
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearSpeakingWatchdog, isSupported]);

  const setVoiceEnabled = useCallback(
    (enabled: boolean) => {
      hasUserGestureRef.current = true;
      setNeedsInteractionHint(false);
      void soundEngine.unlock();
      setVoiceEnabledState(enabled);
      if (!enabled) {
        stopSpeaking();
      } else {
        // Allow re-hovering the most recently toned element to speak it immediately
        lastSpokenAtomicRef.current = null;
        if (soundEnabledRef.current) {
          void soundEngine.playUiCue('enable', true);
        }
      }
    },
    [stopSpeaking]
  );

  const setSoundEnabled = useCallback((enabled: boolean) => {
    hasUserGestureRef.current = true;
    setNeedsInteractionHint(false);
    setSoundEnabledState(enabled);
    if (enabled) {
      // Allow re-hovering the most recently spoken element to chime immediately
      lastSpokenAtomicRef.current = null;
      void soundEngine.unlock().then((ok) => {
        if (ok) {
          void soundEngine.playUiCue('enable', true);
        }
      });
    }
  }, []);

  const playUiCue = useCallback((kind: 'filter' | 'clear' | 'enable') => {
    hasUserGestureRef.current = true;
    setNeedsInteractionHint(false);
    if (!soundEnabledRef.current) {
      return;
    }
    void soundEngine.playUiCue(kind, true);
  }, []);

  const speakElement = useCallback(
    (element: ChemicalElement, options: SpeakElementOptions = {}) => {
      const {
        immediate = false,
        bypassMute = false,
        mode = immediate ? 'pin' : 'hover',
      } = options;

      const shouldSpeak = voiceEnabled || bypassMute;
      const shouldTone = soundEnabled || bypassMute;

      if (!shouldSpeak && !shouldTone) {
        return;
      }

      if (!immediate && !bypassMute && lastSpokenAtomicRef.current === element.number) {
        return;
      }

      lastSpokenAtomicRef.current = element.number;

      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (delayedSpeakTimerRef.current !== null) {
        window.clearTimeout(delayedSpeakTimerRef.current);
        delayedSpeakTimerRef.current = null;
      }

      if (immediate || bypassMute) {
        hasUserGestureRef.current = true;
        pendingBlockedElementRef.current = null;
        setNeedsInteractionHint(false);

        if (shouldTone) {
          void soundEngine
            .playElementChime(element.number, element.category, mode, true)
            .then((played) => {
              if (played) setLastTonedName(element.name);
            });
        }

        if (shouldSpeak) {
          speakNow(element, true);
        }
        return;
      }

      // Cancel active speech ahead of the 55ms hover settle window so Chrome won't drop the next utterance
      if (
        shouldSpeak &&
        isSupported &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending)
      ) {
        speechSeqRef.current += 1;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }

      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;

        if (shouldTone) {
          const allowAudioUnlock = hasUserGestureRef.current;
          void soundEngine
            .playElementChime(
              element.number,
              element.category,
              'hover',
              allowAudioUnlock
            )
            .then((played) => {
              if (played) {
                setLastTonedName(element.name);
              } else if (!hasUserGestureRef.current && soundEngine.isSupported()) {
                pendingBlockedElementRef.current = element;
                setNeedsInteractionHint(true);
              }
            });
        }

        if (shouldSpeak) {
          speakNow(element, false);
        }
      }, 55);
    },
    [isSupported, soundEnabled, speakNow, voiceEnabled]
  );

  return {
    isSupported,
    isAudioSupported,
    hasVoices,
    voiceEnabled,
    setVoiceEnabled,
    soundEnabled,
    setSoundEnabled,
    includeAtomicNumber,
    setIncludeAtomicNumber,
    lastSpokenName,
    lastTonedName,
    isSpeaking,
    needsInteractionHint,
    speakElement,
    playUiCue,
    stopSpeaking,
    resetLastSpoken,
  };
}

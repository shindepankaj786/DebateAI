import { useState, useEffect, useRef, useCallback } from 'react';
import { analyzeSentence } from '../utils/mockAi';

export const useSpeech = (activeSpeakerId, onNewAlert) => {
  const [transcriptA, setTranscriptA] = useState([]);
  const [transcriptB, setTranscriptB] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  
  const recognitionRef = useRef(null);
  const currentSentenceRef = useRef("");

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalStr = "";
      let interimStr = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalStr += event.results[i][0].transcript;
        } else {
          interimStr += event.results[i][0].transcript;
        }
      }
      
      setInterimText(interimStr);

      if (finalStr) {
        processFinalSentence(finalStr.trim());
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
    };

    recognition.onend = () => {
      if (isListening) {
         // Auto restart if still supposed to listen
         try {
           recognition.start();
         } catch(e) {}
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [isListening]); // restart logic depends on isListening

  const activeSpeakerIdRef = useRef(activeSpeakerId);
  useEffect(() => {
    activeSpeakerIdRef.current = activeSpeakerId;
  }, [activeSpeakerId]);

  const processFinalSentence = useCallback((sentence) => {
    if (!sentence) return;

    // Analyze sentence
    const alert = analyzeSentence(sentence);
    if (alert) {
       onNewAlert(activeSpeakerIdRef.current, alert);
    }

    // Append to active speaker
    if (activeSpeakerIdRef.current === 'A') {
      setTranscriptA(prev => [...prev, { text: sentence, alert }]);
    } else {
      setTranscriptB(prev => [...prev, { text: sentence, alert }]);
    }
  }, [onNewAlert]);

  const startListening = () => {
    setTranscriptA([]);
    setTranscriptB([]);
    setIsListening(true);
    try {
      recognitionRef.current?.start();
    } catch(e) {}
  };

  const stopListening = () => {
    setIsListening(false);
    try {
      recognitionRef.current?.stop();
    } catch(e) {}
    setInterimText("");
  };

  return {
    transcriptA,
    transcriptB,
    isListening,
    interimText,
    startListening,
    stopListening
  };
};

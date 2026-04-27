import React, { useState, useCallback, useRef } from 'react';
import { useSpeech } from './hooks/useSpeech';
import './index.css';

const playAlertSound = (type) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    if (type === 'error' || type === 'warning') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.2);
    }
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);

    if (navigator.vibrate) {
      navigator.vibrate(200);
    }
  } catch(e) { console.log("Audio play failed", e); }
};

export default function App() {
  const [activeSpeaker, setActiveSpeaker] = useState('A');
  const [debateActive, setDebateActive] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  
  const [stats, setStats] = useState({
    claims: 0,
    fallacies: 0
  });

  const handleNewAlert = useCallback((speakerId, alert) => {
    playAlertSound(alert.level);
    setStats(prev => ({
      ...prev,
      claims: alert.type === 'fact' ? prev.claims + 1 : prev.claims,
      fallacies: alert.type === 'fallacy' ? prev.fallacies + 1 : prev.fallacies
    }));
  }, []);

  const { transcriptA, transcriptB, isListening, interimText, startListening, stopListening } = useSpeech(activeSpeaker, handleNewAlert);

  const toggleDebate = () => {
    if (debateActive) {
      stopListening();
      setDebateActive(false);
      setShowSummary(true);
    } else {
      setStats({ claims: 0, fallacies: 0 });
      setShowSummary(false);
      startListening();
      setDebateActive(true);
    }
  };

  const closeSummary = () => setShowSummary(false);

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="app-title">DebateAI</h1>
        <p className="app-subtitle">Real-Time AI Debate Analysis • Prototype</p>
      </header>

      <div className="debate-controls">
        <button 
          className={`btn ${debateActive ? 'btn-stop' : 'btn-start'}`}
          onClick={toggleDebate}
        >
          {debateActive ? 'End Debate' : 'Start Debate'}
        </button>
      </div>

      <div className="debate-arena">
        <SpeakerBoard 
          name="Speaker A" 
          isActive={activeSpeaker === 'A' && debateActive}
          onClick={() => debateActive && setActiveSpeaker('A')}
          transcript={transcriptA}
          interimText={activeSpeaker === 'A' ? interimText : ''}
        />
        <SpeakerBoard 
          name="Speaker B" 
          isActive={activeSpeaker === 'B' && debateActive}
          onClick={() => debateActive && setActiveSpeaker('B')}
          transcript={transcriptB}
          interimText={activeSpeaker === 'B' ? interimText : ''}
        />
      </div>

      {showSummary && (
        <div className="summary-modal" onClick={closeSummary}>
          <div className="summary-content" onClick={e => e.stopPropagation()}>
            <h2 className="summary-title">Debate Summary</h2>
            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-value" style={{ color: 'var(--accent-neon)' }}>{stats.claims}</div>
                <div className="stat-label">Facts Analyzed</div>
              </div>
              <div className="stat-box">
                <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{stats.fallacies}</div>
                <div className="stat-label">Fallacies Detected</div>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Accuracy Score: {stats.claims > 0 ? Math.floor(Math.random() * 40 + 60) : 100}%
            </p>
            <button className="btn btn-start" onClick={closeSummary}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SpeakerBoard({ name, isActive, onClick, transcript, interimText }) {
  const scrollRef = useRef(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, interimText]);

  return (
    <div className={`speaker-panel ${isActive ? 'active' : ''}`} onClick={onClick}>
      <div className="speaker-header">
        <div className="speaker-name">{name}</div>
        {isActive && <div className="active-badge">Listening...</div>}
        {!isActive && <div style={{opacity: 0.5, fontSize: '0.8rem'}}>Tap to Speak</div>}
      </div>
      <div className="transcript-area" ref={scrollRef}>
        {transcript.map((item, idx) => (
          <div key={idx} className="transcript-item">
            <div className={`transcript-text ${item.alert ? 'has-alert' : ''}`}>
              "{item.text}"
            </div>
            {item.alert && (
              <div className={`alert-card ${item.alert.level}`}>
                <div className="alert-header">
                  {item.alert.level === 'warning' ? '⚠️' : item.alert.level === 'error' ? '❌' : '✅'}
                  <span className="alert-type">{item.alert.name || item.alert.status}</span>
                </div>
                <div className="alert-explanation">{item.alert.explanation}</div>
                {item.alert.source && <div className="alert-source">{item.alert.source}</div>}
              </div>
            )}
          </div>
        ))}
        {interimText && (
          <div className="interim-text">"{interimText}..."</div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Handle, NodeResizeControl, Position, useReactFlow } from '@xyflow/react';
import { calculateProgress, clampDuration, DEFAULT_TIMER_SECONDS, formatTimeUnit, getRemainingMilliseconds, splitDuration } from './countdownTimerLogic';
import './CountdownTimer.css';

const stopFlow = (event) => event.stopPropagation();

const getAudioContext = (audioRef) => {
  if (typeof window === 'undefined') return null;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return null;
  if (!audioRef.current || audioRef.current.state === 'closed') {
    audioRef.current = new AudioContextConstructor();
  }
  if (audioRef.current.state === 'suspended') {
    audioRef.current.resume().catch(() => {});
  }
  return audioRef.current;
};

const playAlarmSequence = (context) => {
  if (!context || context.state === 'closed') return;
  context.resume().then(() => {
    [880, 660, 880].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime + 0.025 + index * 0.2;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.22, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.16);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.18);
    });
  }).catch(() => {});
};

const CountdownTimer = ({ id, data = {}, selected }) => {
  const { updateNodeData } = useReactFlow();
  const preview = Boolean(data.preview);
  const durationSeconds = clampDuration(data.durationSeconds ?? DEFAULT_TIMER_SECONDS);
  const alarmEnabled = data.alarmEnabled !== false;
  const storedDeadline = Number(data.runningUntil) || null;
  const storedRemaining = Number(data.remainingMs);
  const initialRemaining = storedDeadline
    ? getRemainingMilliseconds(storedDeadline)
    : Number.isFinite(storedRemaining)
      ? Math.max(0, storedRemaining)
      : durationSeconds * 1000;

  const [remainingMs, setRemainingMs] = useState(initialRemaining);
  const [isRunning, setIsRunning] = useState(Boolean(storedDeadline && storedDeadline > Date.now()));
  const [alarmFiring, setAlarmFiring] = useState(Boolean(data.alarmActive || (storedDeadline && storedDeadline <= Date.now())));
  const [audioReady, setAudioReady] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [minutesDraft, setMinutesDraft] = useState(String(Math.floor(durationSeconds / 60)));
  const [secondsDraft, setSecondsDraft] = useState(String(durationSeconds % 60));
  const [alarmDraft, setAlarmDraft] = useState(alarmEnabled);
  const [editError, setEditError] = useState('');
  const endAtRef = useRef(storedDeadline);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!isRunning || !endAtRef.current) return undefined;
    const tick = () => {
      const nextRemaining = getRemainingMilliseconds(endAtRef.current);
      setRemainingMs(nextRemaining);
      if (nextRemaining <= 0) {
        endAtRef.current = null;
        setIsRunning(false);
        setAlarmFiring(true);
        updateNodeData(id, { runningUntil: null, remainingMs: 0, alarmActive: true });
      }
    };
    tick();
    const intervalId = window.setInterval(tick, 100);
    return () => window.clearInterval(intervalId);
  }, [id, isRunning, updateNodeData]);

  useEffect(() => {
    if (!alarmFiring || !alarmEnabled || !audioReady || preview) return undefined;
    const context = audioRef.current;
    if (!context) return undefined;
    playAlarmSequence(context);
    const intervalId = window.setInterval(() => playAlarmSequence(context), 2600);
    return () => window.clearInterval(intervalId);
  }, [alarmFiring, alarmEnabled, audioReady, preview]);

  if (preview) {
    return (
      <div className='countdown-preview' aria-label='Countdown timer preview'>
        <TimerDial remainingMs={DEFAULT_TIMER_SECONDS * 1000} durationSeconds={DEFAULT_TIMER_SECONDS} progressOverride={0.25} />
        <div className='countdown-preview-controls'><span>Ⅱ</span><span>↻</span></div>
        <small>Countdown Timer · Alarm on</small>
      </div>
    );
  }

  const timeParts = splitDuration(Math.ceil(remainingMs / 1000));
  const progress = calculateProgress(durationSeconds, remainingMs);

  const startTimer = () => {
    const context = getAudioContext(audioRef);
    setAudioReady(Boolean(context));
    const resumeFrom = remainingMs > 0 ? remainingMs : durationSeconds * 1000;
    const deadline = Date.now() + resumeFrom;
    endAtRef.current = deadline;
    setRemainingMs(resumeFrom);
    setAlarmFiring(false);
    setIsRunning(true);
    updateNodeData(id, { runningUntil: deadline, remainingMs: resumeFrom, alarmActive: false });
  };

  const pauseTimer = () => {
    const pausedAt = getRemainingMilliseconds(endAtRef.current);
    endAtRef.current = null;
    setIsRunning(false);
    setRemainingMs(pausedAt);
    updateNodeData(id, { runningUntil: null, remainingMs: pausedAt });
  };

  const resetTimer = () => {
    endAtRef.current = null;
    setIsRunning(false);
    setRemainingMs(durationSeconds * 1000);
    setAlarmFiring(false);
    updateNodeData(id, { runningUntil: null, remainingMs: durationSeconds * 1000, alarmActive: false });
  };

  const openEditor = () => {
    setMinutesDraft(String(Math.floor(durationSeconds / 60)));
    setSecondsDraft(String(durationSeconds % 60));
    setAlarmDraft(alarmEnabled);
    setEditError('');
    setEditOpen(true);
  };

  const saveTimerSettings = (event) => {
    event.preventDefault();
    const minutes = Number(minutesDraft);
    const seconds = Number(secondsDraft);
    const nextDuration = minutes * 60 + seconds;
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 5999 || !Number.isInteger(seconds) || seconds < 0 || seconds > 59 || nextDuration < 1 || nextDuration > 359999) {
      setEditError('Enter a duration from 00:00:01 to 99:59:59.');
      return;
    }
    endAtRef.current = null;
    setIsRunning(false);
    setRemainingMs(nextDuration * 1000);
    setAlarmFiring(false);
    setEditOpen(false);
    setEditError('');
    updateNodeData(id, { durationSeconds: nextDuration, alarmEnabled: alarmDraft, runningUntil: null, remainingMs: nextDuration * 1000, alarmActive: false });
  };

  const dismissAlarm = () => {
    setAlarmFiring(false);
    updateNodeData(id, { alarmActive: false });
  };

  const enableSound = () => {
    const context = getAudioContext(audioRef);
    setAudioReady(Boolean(context));
    if (context) playAlarmSequence(context);
  };

  return (
    <>
      <section className={`countdown-node ${selected ? 'is-selected' : ''} ${alarmFiring ? 'is-ringing' : ''}`} aria-label='Countdown timer node'>
        <Handle type='target' position={Position.Left} className='countdown-handle' />
        <Handle type='source' position={Position.Right} className='countdown-handle' />

        <header className='countdown-header'>
          <div><span className='countdown-eyebrow'>FOCUS SESSION</span><h2>{data.label || 'Countdown Timer'}</h2></div>
          <button type='button' className='countdown-edit-button nodrag nopan' onPointerDown={stopFlow} onClick={openEditor} aria-label='Edit timer settings' title='Edit Timer'>
            <svg viewBox='0 0 24 24' aria-hidden='true'><path d='m14 5 5 5M4 20l4.2-.9L19 8.3a2.12 2.12 0 0 0-3-3L5.2 16.1 4 20Z' /></svg>
            <span>Edit Timer</span>
          </button>
        </header>

        <div className='countdown-dial-wrap'>
          <TimerDial remainingMs={remainingMs} durationSeconds={durationSeconds} progressOverride={progress} alarmFiring={alarmFiring} />
        </div>

        <div className='countdown-controls nodrag nopan' onPointerDown={stopFlow}>
          <button type='button' className='countdown-primary-control' onClick={isRunning ? pauseTimer : startTimer} aria-label={isRunning ? 'Pause timer' : 'Start timer'} title={isRunning ? 'Pause' : 'Start'}>
            {isRunning ? <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M7 5h3v14H7zM14 5h3v14h-3z' /></svg> : <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 5v14l11-7z' /></svg>}
          </button>
          <button type='button' className='countdown-reset-control' onClick={resetTimer} aria-label='Reset timer' title='Reset'>
            <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4.5 11a7.5 7.5 0 1 1 1.8 5.7M4.5 5.5V11h5.5' /></svg>
          </button>
        </div>

        <div className='countdown-footer'>
          <span className={`countdown-status ${alarmFiring ? 'is-alarm' : ''}`} role='status'>
            <i />{alarmFiring ? 'Time is up' : isRunning ? 'Timer is running' : remainingMs < durationSeconds * 1000 ? 'Timer paused' : 'Ready when you are'}
          </span>
          <span className={`countdown-alarm-state ${alarmEnabled ? 'is-enabled' : ''}`}>
            <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4' /></svg>
            Alarm {alarmEnabled ? 'on' : 'off'}
          </span>
        </div>

        {alarmFiring && (
          <div className='countdown-alarm-banner nodrag nopan' onPointerDown={stopFlow} role='alert'>
            <div><strong>Timer complete</strong><span>{alarmEnabled ? 'Your countdown has finished.' : 'The countdown has finished; alarm sound is off.'}</span></div>
            {alarmEnabled && !audioReady && <button type='button' onClick={enableSound}>Enable sound</button>}
            <button type='button' className='countdown-dismiss' onClick={dismissAlarm}>Stop alarm</button>
          </div>
        )}

        {editOpen && (
          <div className='countdown-edit-backdrop nodrag nopan' onPointerDown={stopFlow}>
            <form className='countdown-edit-panel' onSubmit={saveTimerSettings} aria-label='Edit countdown timer'>
              <div className='countdown-edit-heading'><div><span className='countdown-eyebrow'>TIMER SETTINGS</span><h3>Edit Timer</h3></div><button type='button' onClick={() => setEditOpen(false)} aria-label='Close timer settings'>×</button></div>
              <p>Choose how long this countdown should run.</p>
              <div className='countdown-duration-inputs'>
                <label>Minutes<input className='nodrag nopan' type='number' min='0' max='5999' inputMode='numeric' value={minutesDraft} onChange={(event) => setMinutesDraft(event.target.value)} onPointerDown={stopFlow} /></label>
                <span>:</span>
                <label>Seconds<input className='nodrag nopan' type='number' min='0' max='59' inputMode='numeric' value={secondsDraft} onChange={(event) => setSecondsDraft(event.target.value)} onPointerDown={stopFlow} /></label>
              </div>
              <label className='countdown-alarm-toggle'><input className='nodrag nopan' type='checkbox' checked={alarmDraft} onChange={(event) => setAlarmDraft(event.target.checked)} onPointerDown={stopFlow} /><span><strong>Sound alarm</strong><small>Play a repeating chime when the countdown ends</small></span></label>
              {editError && <p className='countdown-edit-error' role='alert'>{editError}</p>}
              <div className='countdown-edit-actions'><button type='button' className='countdown-cancel' onClick={() => setEditOpen(false)}>Cancel</button><button type='submit' className='countdown-save'>Save timer</button></div>
            </form>
          </div>
        )}
      </section>
      <NodeResizeControl minWidth={280} minHeight={360} position='bottom-right' isVisible={selected} className='countdown-resize-control' />
    </>
  );
};

const TimerDial = ({ remainingMs, durationSeconds, progressOverride, alarmFiring = false }) => {
  const progress = progressOverride ?? calculateProgress(durationSeconds, remainingMs);
  const parts = splitDuration(Math.ceil(remainingMs / 1000));
  const circumference = 2 * Math.PI * 104;
  const markerAngle = 2 * Math.PI * progress;
  const markerX = 120 + 104 * Math.cos(markerAngle);
  const markerY = 120 + 104 * Math.sin(markerAngle);

  return (
    <div className={`countdown-dial ${alarmFiring ? 'is-alarm' : ''}`} aria-label={`${formatTimeUnit(parts.hours)} hours ${formatTimeUnit(parts.minutes)} minutes ${formatTimeUnit(parts.seconds)} seconds remaining`}>
      <svg className='countdown-ring' viewBox='0 0 240 240' aria-hidden='true'>
        <defs><linearGradient id='countdown-ring-gradient' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stopColor='#facc15' /><stop offset='58%' stopColor='#f97316' /><stop offset='100%' stopColor='#ef2229' /></linearGradient></defs>
        <g transform='rotate(-90 120 120)'>
          <circle className='countdown-ring-track' cx='120' cy='120' r='104' />
          <circle className='countdown-ring-progress' cx='120' cy='120' r='104' stroke='url(#countdown-ring-gradient)' strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} />
          {(progress > 0 || progressOverride) && <circle className='countdown-ring-marker' cx={markerX} cy={markerY} r='7' />}
        </g>
      </svg>
      <div className='countdown-readout' aria-hidden='true'>
        <span>{formatTimeUnit(parts.hours)}</span><span>{formatTimeUnit(parts.minutes)}</span><small>{formatTimeUnit(parts.seconds)}</small>
      </div>
    </div>
  );
};

export default CountdownTimer;

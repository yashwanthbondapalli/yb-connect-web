'use client';

import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  Suspense,
  useId,
} from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Room,
  RoomEvent,
  Track,
  DisconnectReason,
  ConnectionState,
} from 'livekit-client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMic,
  FiMicOff,
  FiVideo,
  FiVideoOff,
  FiMonitor,
  FiPhoneOff,
  FiShield,
  FiClock,
  FiAlertTriangle,
  FiRefreshCw,
  FiLock,
  FiCheckCircle,
  FiMessageSquare,
  FiInfo,
  FiMaximize2,
  FiMinimize2,
  FiGrid,
  FiColumns,
  FiLayers,
  FiSend,
  FiX,
  FiRefreshCcw,
  FiSettings,
  FiVolume2,
} from 'react-icons/fi';

const RAW_ENV_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://api.ybconnect.in'
).replace(/\/+$/, '');

const ROOT_API_ORIGIN = RAW_ENV_URL.replace(/\/api(\/v1)?$/, '');

const CANDIDATE_API_BASES = Array.from(
  new Set([
    `${ROOT_API_ORIGIN}/api`,
    `${ROOT_API_ORIGIN}/api/v1`,
    RAW_ENV_URL,
    'https://api.ybconnect.in/api',
    'https://api.ybconnect.in/api/v1',
    'https://api.ybconnect.in',
  ])
);

const SESSION_GRACE_MS = 10 * 60 * 1000; // Strictly +10 mins past scheduled end (matches Mobile App)

// Bandwidth-Optimized LiveKit Caps (Matches Mobile 650 kbps Cap)
const CAMERA_MAX_BITRATE_BPS = 650_000;
const CAMERA_MAX_FRAMERATE = 24;
const CAMERA_CAPTURE_RESOLUTION = {
  width: 960,
  height: 540,
  frameRate: CAMERA_MAX_FRAMERATE,
};
const SCREEN_SHARE_MAX_BITRATE_BPS = 1_200_000;
const SCREEN_SHARE_MAX_FRAMERATE = 15;

let cachedWorkingBaseUrl: string | null = null;

async function postLivekitWebApi(path: string, body: Record<string, any>) {
  const candidates = cachedWorkingBaseUrl
    ? [
        cachedWorkingBaseUrl,
        ...CANDIDATE_API_BASES.filter((b) => b !== cachedWorkingBaseUrl),
      ]
    : CANDIDATE_API_BASES;

  let lastRes: Response | null = null;
  let lastJson: any = null;

  for (const base of candidates) {
    try {
      const res = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const json = isJson ? await res.json() : null;

      if (
        res.status === 404 &&
        (!isJson || !json?.error?.toLowerCase().includes('appointment'))
      ) {
        lastRes = res;
        lastJson = json;
        continue;
      }

      if (isJson && json) {
        cachedWorkingBaseUrl = base;
        return { res, json };
      }
    } catch (err) {
      // Try next candidate
    }
  }

  return {
    res: lastRes || new Response(null, { status: 404 }),
    json: lastJson || {
      success: false,
      error:
        'Unable to reach the YBC video studio right now. Please try again in a moment.',
    },
  };
}

type RoomStatus =
  | 'verifying'
  | 'waiting_window'
  | 'ready_lobby'
  | 'connecting'
  | 'in_call'
  | 'duplicate_kicked'
  | 'quota_exhausted'
  | 'ended'
  | 'completed'
  | 'error';

type LayoutMode = 'pip' | 'horizontal_split' | 'vertical_split';

interface ParticipantProfile {
  _id: string;
  name: string;
  designation: string;
  companyName?: string;
  profileImage?: string;
}

interface SessionMetadata {
  requestId: string;
  topic: string;
  scheduledAt: string;
  scheduledEndAt: string;
  hardCutoffAt?: string;
  durationMinutes: number;
  amount: number;
  bothConnectedSeconds?: number;
  expertPresentSeconds?: number;
  studentPresentSeconds?: number;
  expert: ParticipantProfile;
  student: ParticipantProfile;
}

interface ChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  text: string;
  timestamp: string;
  isLocal: boolean;
}

const QUICK_CHAT_CHIPS = [
  'Can you hear me clearly?',
  'Sharing my screen now',
  'Give me 1 minute please',
  'Network reconnecting, one sec',
];

const REACTION_EMOJIS = ['✋', '👍', '👏', '🔥', '💡'];

// Safe scheduled end & hard cutoff helpers (guaranteed +10m max grace, identical to Mobile App)
function getSessionEndMs(session: SessionMetadata | null): number | null {
  if (!session) return null;
  if (session.scheduledEndAt) {
    const endMs = new Date(session.scheduledEndAt).getTime();
    if (Number.isFinite(endMs) && endMs > 0) return endMs;
  }
  if (session.scheduledAt) {
    const startMs = new Date(session.scheduledAt).getTime();
    if (Number.isFinite(startMs) && startMs > 0) {
      return startMs + (Number(session.durationMinutes) || 30) * 60 * 1000;
    }
  }
  return null;
}

function getHardCutoffMs(session: SessionMetadata | null): number | null {
  const endMs = getSessionEndMs(session);
  if (!endMs) return null;
  const strictGraceCutoff = endMs + SESSION_GRACE_MS;

  if (session?.hardCutoffAt) {
    const serverCutoff = new Date(session.hardCutoffAt).getTime();
    if (Number.isFinite(serverCutoff) && serverCutoff > 0) {
      return Math.min(serverCutoff, strictGraceCutoff);
    }
  }
  return strictGraceCutoff;
}

// ============================================================================
// YBC BRIDGE ARCH WITH WAVING DOTS (EXACT MATCH TO MOBILE APP BRAND IDENTITY)
// ============================================================================
function YbcBridgeWaveLogo({
  width = 48,
  cutoutColor = '#0B0E14',
}: {
  width?: number;
  cutoutColor?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const height = Math.round(width * 0.34);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 overflow-visible select-none pointer-events-none"
      aria-label="YBC"
    >
      <defs>
        <linearGradient
          id={`ybcLeftGrad_${uid}`}
          x1="0%"
          y1="50%"
          x2="100%"
          y2="50%"
        >
          <stop offset="0%" stopColor="#F15628" />
          <stop offset="100%" stopColor="#F67725" />
        </linearGradient>
        <linearGradient
          id={`ybcRightGrad_${uid}`}
          x1="0%"
          y1="50%"
          x2="100%"
          y2="50%"
        >
          <stop offset="0%" stopColor="#F78E23" />
          <stop offset="100%" stopColor="#FBAE28" />
        </linearGradient>
        <clipPath id={`ybcArchClip_${uid}`}>
          <rect x="0" y="16" width="120" height="26" />
        </clipPath>
        <clipPath id={`ybcRightOverlap_${uid}`}>
          <path d="M55 16 H120 V42 H55 Q62 29 55 16 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#ybcArchClip_${uid})`}>
        <circle cx="54" cy="84" r="67" fill={`url(#ybcLeftGrad_${uid})`} />
        <g clipPath={`url(#ybcRightOverlap_${uid})`}>
          <circle cx="66" cy="84" r="67" fill={`url(#ybcRightGrad_${uid})`} />
        </g>
        <circle cx="60" cy="68" r="42.5" fill={cutoutColor} />
      </g>

      <motion.circle
        cx="31"
        cy="11"
        r="6.2"
        fill="#F15A29"
        animate={{ cy: [11, 6.8, 11] }}
        transition={{
          duration: 1.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.circle
        cx="89"
        cy="11"
        r="6.2"
        fill="#FAA928"
        animate={{ cy: [11, 6.8, 11] }}
        transition={{
          duration: 1.8,
          delay: 0.45,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </svg>
  );
}

// ============================================================================
// 3-DOT BOUNCING LOADER (CORAL -> YBC GOLD -> AMBER)
// ============================================================================
function BouncingDotsLoader({ size = 8 }: { size?: number }) {
  const colors = ['#F15628', '#FBC11A', '#FBAE28'];
  return (
    <div className="inline-flex items-center justify-center gap-1.5">
      {colors.map((color, idx) => (
        <motion.span
          key={color}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          }}
          animate={{ y: [0, -7, 0] }}
          transition={{
            duration: 0.72,
            delay: idx * 0.14,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// REUSABLE WEBRTC VIDEO TRACK RENDERER (Auto-Recovers After Track Restarts)
// ============================================================================
function LiveKitVideoView({
  track,
  mirror = false,
  contain = false,
  reattachTick = 0,
}: {
  track: Track | null;
  mirror?: boolean;
  contain?: boolean;
  reattachTick?: number;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !track) return;

    track.attach(el);

    const tryPlay = () => {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };

    tryPlay();
    el.addEventListener('loadedmetadata', tryPlay);
    el.addEventListener('canplay', tryPlay);

    return () => {
      el.removeEventListener('loadedmetadata', tryPlay);
      el.removeEventListener('canplay', tryPlay);
      track.detach(el);
    };
  }, [track, track?.sid, reattachTick]);

  if (!track) return null;

  return (
    <video
      key={track.sid || 'lk-video'}
      ref={videoRef}
      autoPlay
      playsInline
      muted
      onContextMenu={(e) => e.preventDefault()}
      className={`absolute inset-0 w-full h-full ${
        contain ? 'object-contain bg-[#05070A]' : 'object-cover'
      } ${mirror ? '-scale-x-100' : ''}`}
    />
  );
}

// ============================================================================
// MAIN MEET STUDIO COMPONENT
// ============================================================================
function MeetRoomContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get('id') || '';
  const ticket = searchParams.get('ticket') || '';

  const [status, setStatus] = useState<RoomStatus>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [sessionData, setSessionData] = useState<SessionMetadata | null>(null);
  const [myRole, setMyRole] = useState<'expert' | 'student'>('student');
  const [myName, setMyName] = useState<string>('Participant');
  const [unlocksAtIso, setUnlocksAtIso] = useState<string | null>(null);
  const [countdownText, setCountdownText] = useState<string>('');

  // Hardware & Track States
  const [isMicEnabled, setIsMicEnabled] = useState<boolean>(true);
  const [isCamEnabled, setIsCamEnabled] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [remoteScreenSharing, setRemoteScreenSharing] = useState<boolean>(false);
  const [isTogglingScreenShare, setIsTogglingScreenShare] =
    useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [localCamTrack, setLocalCamTrack] = useState<Track | null>(null);
  const [remoteCamTrack, setRemoteCamTrack] = useState<Track | null>(null);
  const [screenShareTrack, setScreenShareTrack] = useState<Track | null>(null);
  const [screenShareOwner, setScreenShareOwner] = useState<
    'local' | 'remote' | null
  >(null);
  const [mediaRefreshTick, setMediaRefreshTick] = useState<number>(0);

  // Device Selector State
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] =
    useState<string>('');
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] =
    useState<string>('');
  const [deviceModalOpen, setDeviceModalOpen] = useState<boolean>(false);

  // Remote Participant State
  const [remoteConnected, setRemoteConnected] = useState<boolean>(false);
  const [remoteMicMuted, setRemoteMicMuted] = useState<boolean>(false);
  const [remoteCamMuted, setRemoteCamMuted] = useState<boolean>(true);
  const [localSpeaking, setLocalSpeaking] = useState<boolean>(false);
  const [remoteSpeaking, setRemoteSpeaking] = useState<boolean>(false);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [audioBlocked, setAudioBlocked] = useState<boolean>(false);

  // Layout & UI Modals State
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('horizontal_split');
  const [isMainSwapped, setIsMainSwapped] = useState<boolean>(false);
  const [hideFilmstripInShare, setHideFilmstripInShare] =
    useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState<boolean>(false);

  // Security & Moving Watermark State
  const [securityBanner, setSecurityBanner] = useState<string | null>(null);
  const [watermarkPosIndex, setWatermarkPosIndex] = useState<number>(0);
  const [isTabHiddenCurtain, setIsTabHiddenCurtain] = useState<boolean>(false);

  // Avatar error fallbacks
  const [localImgFailed, setLocalImgFailed] = useState<boolean>(false);
  const [remoteImgFailed, setRemoteImgFailed] = useState<boolean>(false);

  // Interactive DataChannel State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draftMessage, setDraftMessage] = useState<string>('');
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [handRaised, setHandRaised] = useState<boolean>(false);
  const [remoteHandRaised, setRemoteHandRaised] = useState<boolean>(false);
  const [floatingReaction, setFloatingReaction] = useState<{
    emoji: string;
    sender: string;
  } | null>(null);

  // Fair-Play & Session Timers
  const [remainingSeconds, setRemainingSeconds] = useState<number>(1800);
  const [togetherSeconds, setTogetherSeconds] = useState<number>(0);
  const [expertWaitSeconds, setExpertWaitSeconds] = useState<number>(0);

  // Refs to prevent stale closures & coordinate single-presenter screen share
  const roomRef = useRef<Room | null>(null);
  const remoteAudioContainerRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatOpenRef = useRef<boolean>(false);
  const isScreenSharingRef = useRef<boolean>(false);
  const remoteScreenSharingRef = useRef<boolean>(false);
  const isRequestingScreenShareRef = useRef<boolean>(false);
  const didForceTakeoverRef = useRef<boolean>(false);
  const remoteConnectedRef = useRef<boolean>(false);
  const sessionDataRef = useRef<SessionMetadata | null>(null);
  const myRoleRef = useRef<'expert' | 'student'>('student');
  const myNameRef = useRef<string>('Participant');
  const hasSentLeaveRef = useRef<boolean>(false);
  const isClosingCallRef = useRef<boolean>(false);
  const securityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  isScreenSharingRef.current = isScreenSharing;
  remoteScreenSharingRef.current = remoteScreenSharing;
  remoteConnectedRef.current = remoteConnected;
  sessionDataRef.current = sessionData;
  myRoleRef.current = myRole;
  myNameRef.current = myName;

  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) {
      setUnreadCount(0);
      setTimeout(
        () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
        100
      );
    }
  }, [chatOpen]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 768) {
        setLayoutMode('pip');
      } else {
        setLayoutMode('horizontal_split');
      }
    }
  }, []);

  // Shift anti-piracy watermark gently every 20s
  useEffect(() => {
    const wmTimer = setInterval(() => {
      setWatermarkPosIndex((prev) => (prev + 1) % 4);
    }, 20000);
    return () => clearInterval(wmTimer);
  }, []);

  const showSecurityAlertBanner = useCallback((text: string) => {
    setSecurityBanner(text);
    if (securityTimerRef.current) clearTimeout(securityTimerRef.current);
    securityTimerRef.current = setTimeout(() => {
      setSecurityBanner(null);
    }, 4500);
  }, []);

  const sendDataPacket = useCallback(async (dataObj: any) => {
    const room = roomRef.current;
    if (!room?.localParticipant) return;
    try {
      const bytes = new TextEncoder().encode(JSON.stringify(dataObj));
      await room.localParticipant.publishData(bytes, { reliable: true });
    } catch (e) {}
  }, []);

  const myInfo =
    myRole === 'expert' ? sessionData?.expert : sessionData?.student;
  const otherPeer =
    myRole === 'expert' ? sessionData?.student : sessionData?.expert;

  const formatMMSS = (sec: number) => {
    const absSec = Math.max(0, sec);
    const m = Math.floor(absSec / 60);
    const s = absSec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to attach & guarantee playback of any remote audio track
  const ensureRemoteAudioPlaying = useCallback((track: Track) => {
    const container = remoteAudioContainerRef.current;
    if (!container || track.kind !== Track.Kind.Audio) return;

    const existingAttached = (track.attachedElements || []) as HTMLAudioElement[];
    if (existingAttached.length > 0) {
      existingAttached.forEach((el) => {
        if (el.paused) {
          el.play().catch(() => setAudioBlocked(true));
        }
      });
      return;
    }

    const audioEl = track.attach() as HTMLAudioElement;
    audioEl.autoplay = true;
    audioEl.setAttribute('playsinline', 'true');
    container.appendChild(audioEl);
    audioEl.play().catch(() => setAudioBlocked(true));
  }, []);

  const reportWebEvent = useCallback(
    async (
      action: 'join' | 'heartbeat' | 'leave' | 'quota_error',
      errorReason?: string
    ) => {
      if (!requestId || !ticket) return null;
      if (action === 'leave') {
        if (hasSentLeaveRef.current) return null;
        hasSentLeaveRef.current = true;
      }
      try {
        const { json } = await postLivekitWebApi('/livekit/web-session-event', {
          requestId,
          ticket,
          action,
          errorReason,
        });
        if (json?.success && json.data) {
          if (typeof json.data.bothConnectedSeconds === 'number') {
            setTogetherSeconds((prev) =>
              Math.max(prev, json.data.bothConnectedSeconds)
            );
          }
          if (typeof json.data.expertPresentSeconds === 'number') {
            setExpertWaitSeconds((prev) =>
              Math.max(prev, json.data.expertPresentSeconds)
            );
          }
          return json.data;
        }
      } catch (e) {}
      return null;
    },
    [requestId, ticket]
  );

  // Guaranteed full hardware + LiveKit teardown (matches Mobile App safeDisconnectAndLeave)
  const disconnectAndEndSession = useCallback(
    async (targetStatus: 'ended' | 'completed' | 'duplicate_kicked') => {
      if (isClosingCallRef.current) return;
      isClosingCallRef.current = true;

      setLeaveConfirmOpen(false);
      setChatOpen(false);
      setInfoOpen(false);
      setDeviceModalOpen(false);
      setIsTabHiddenCurtain(false);
      didForceTakeoverRef.current = false;

      const room = roomRef.current;
      roomRef.current = null;

      try {
        if (room?.localParticipant) {
          if (room.localParticipant.isScreenShareEnabled) {
            await room.localParticipant
              .setScreenShareEnabled(false)
              .catch(() => {});
          }
          await room.localParticipant.setCameraEnabled(false).catch(() => {});
          await room.localParticipant
            .setMicrophoneEnabled(false)
            .catch(() => {});

          room.localParticipant.trackPublications.forEach((pub) => {
            try {
              pub.track?.stop();
            } catch (e) {}
          });
        }
      } catch (e) {}

      try {
        await room?.disconnect(true);
      } catch (e) {}

      if (remoteAudioContainerRef.current) {
        remoteAudioContainerRef.current.innerHTML = '';
      }

      setLocalCamTrack(null);
      setRemoteCamTrack(null);
      setScreenShareTrack(null);
      setScreenShareOwner(null);
      setIsScreenSharing(false);
      setRemoteScreenSharing(false);
      setRemoteConnected(false);

      if (targetStatus !== 'duplicate_kicked') {
        await reportWebEvent('leave');
      }

      setStatus(targetStatus);
    },
    [reportWebEvent]
  );

  // Full cleanup if user navigates away from the page
  useEffect(() => {
    return () => {
      if (securityTimerRef.current) clearTimeout(securityTimerRef.current);
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
      const room = roomRef.current;
      if (room) {
        roomRef.current = null;
        try {
          room.localParticipant?.trackPublications.forEach((pub) =>
            pub.track?.stop()
          );
          room.disconnect(true);
        } catch (e) {}
      }
    };
  }, []);

  // Browser privacy curtain + screenshot hotkey deterrent + immediate cutoff check on tab return
  useEffect(() => {
    if (status !== 'in_call') {
      setIsTabHiddenCurtain(false);
      return;
    }

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const cutoffMs = getHardCutoffMs(sessionDataRef.current);
        if (cutoffMs && Date.now() >= cutoffMs) {
          disconnectAndEndSession('completed');
          return;
        }
        setIsTabHiddenCurtain(false);
        return;
      }

      if (isScreenSharingRef.current || isRequestingScreenShareRef.current) {
        setIsTabHiddenCurtain(false);
        return;
      }
      setIsTabHiddenCurtain(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isScreenSharingRef.current || isRequestingScreenShareRef.current) {
        return;
      }
      const isPrintScreen = e.key === 'PrintScreen';
      const isMacShot =
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        ['3', '4', '5'].includes(e.key);
      if (isPrintScreen || isMacShot) {
        e.preventDefault();
        showSecurityAlertBanner(
          'Screen recording & screenshots are prohibited during 1:1 sessions.'
        );
        const activeSession = sessionDataRef.current;
        const sender =
          myRoleRef.current === 'expert'
            ? activeSession?.expert?.name
            : activeSession?.student?.name;
        sendDataPacket({
          type: 'security_alert',
          senderName: (sender || myNameRef.current || 'Participant').split(
            ' '
          )[0],
        });
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [status, disconnectAndEndSession, sendDataPacket, showSecurityAlertBanner]);

  const verifyTicketAndFetchSession = useCallback(async () => {
    if (!requestId || !ticket) {
      setStatus('error');
      setErrorMessage(
        'Missing session ID or security ticket. Please tap "Copy Laptop Link" inside the YBC mobile app.'
      );
      return;
    }

    try {
      setStatus('verifying');
      const { res, json } = await postLivekitWebApi('/livekit/web-token', {
        requestId,
        ticket,
      });

      if (!res.ok || !json?.success) {
        if (res.status === 503 || json?.code === 'LIVEKIT_CONFIG_MISSING') {
          await reportWebEvent(
            'quota_error',
            json?.error || 'service_unavailable'
          );
          setStatus('quota_exhausted');
          return;
        }
        setStatus('error');
        setErrorMessage(json?.error || 'Unable to verify meeting link.');
        return;
      }

      const payload = json.data;
      const incomingSession: SessionMetadata | null = payload.session || null;
      setSessionData(incomingSession);
      setMyRole(payload.role);
      setMyName(payload.participantName || 'Participant');
      setTogetherSeconds(Number(incomingSession?.bothConnectedSeconds) || 0);
      setExpertWaitSeconds(Number(incomingSession?.expertPresentSeconds) || 0);

      const endMs = getSessionEndMs(incomingSession);
      const cutoffMs = getHardCutoffMs(incomingSession);

      if (endMs) {
        setRemainingSeconds(Math.floor((endMs - Date.now()) / 1000));
      }

      if (cutoffMs && Date.now() >= cutoffMs) {
        setStatus('completed');
        return;
      }

      if (payload.locked) {
        setUnlocksAtIso(payload.unlocksAt);
        setStatus('waiting_window');
        return;
      }

      setStatus('ready_lobby');
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(
        'Network error connecting to YBC. Please check your internet connection and try again.'
      );
    }
  }, [requestId, ticket, reportWebEvent]);

  useEffect(() => {
    verifyTicketAndFetchSession();
  }, [verifyTicketAndFetchSession]);

  useEffect(() => {
    if (status !== 'waiting_window' || !unlocksAtIso) return;
    const timer = setInterval(() => {
      const diffMs = new Date(unlocksAtIso).getTime() - Date.now();
      if (diffMs <= 0) {
        clearInterval(timer);
        verifyTicketAndFetchSession();
      } else {
        const mins = Math.floor(diffMs / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);
        setCountdownText(`${mins}m ${secs < 10 ? '0' : ''}${secs}s`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, unlocksAtIso, verifyTicketAndFetchSession]);

  // Sync ALL local & remote tracks (Camera, ScreenShare, Audio) reliably across Mobile ↔ Web
  const syncRoomTracks = useCallback(
    (room: Room, bumpMediaTick = false) => {
      const localCamPub = room.localParticipant.getTrackPublication(
        Track.Source.Camera
      );
      const hasLocalCam = Boolean(
        localCamPub?.track &&
          !localCamPub.isMuted &&
          room.localParticipant.isCameraEnabled
      );
      setLocalCamTrack(hasLocalCam ? (localCamPub!.track as Track) : null);
      setIsCamEnabled(room.localParticipant.isCameraEnabled);
      setIsMicEnabled(room.localParticipant.isMicrophoneEnabled);
      setIsScreenSharing(room.localParticipant.isScreenShareEnabled);

      const localScreenPub = room.localParticipant.getTrackPublication(
        Track.Source.ScreenShare
      );
      const hasLocalScreen = Boolean(
        localScreenPub?.track &&
          !localScreenPub.isMuted &&
          room.localParticipant.isScreenShareEnabled
      );

      const remotes = Array.from(room.remoteParticipants.values());
      if (remotes.length > 0) {
        const remoteP = remotes[0];
        setRemoteConnected(true);

        // 1. Force-subscribe & verify playback for every remote audio track
        const remoteAudioPubs = Array.from(
          remoteP.audioTrackPublications.values()
        );
        let anyRemoteMicActive = false;

        remoteAudioPubs.forEach((pub: any) => {
          if (typeof pub.setSubscribed === 'function' && !pub.isSubscribed) {
            pub.setSubscribed(true);
          }
          if (pub.track && !pub.isMuted) {
            ensureRemoteAudioPlaying(pub.track as Track);
            if (pub.source === Track.Source.Microphone) {
              anyRemoteMicActive = true;
            }
          }
        });

        setRemoteMicMuted(
          !(remoteP.isMicrophoneEnabled || anyRemoteMicActive)
        );

        // 2. Remote camera track
        const allRemoteVideoPubs = Array.from(
          remoteP.videoTrackPublications.values()
        );
        const allRemotePubs = Array.from(remoteP.trackPublications.values());

        const remoteCamPub: any =
          remoteP.getTrackPublication(Track.Source.Camera) ||
          allRemoteVideoPubs.find((p) => p.source === Track.Source.Camera);

        if (remoteCamPub) {
          if (
            typeof remoteCamPub.setSubscribed === 'function' &&
            !remoteCamPub.isSubscribed
          ) {
            remoteCamPub.setSubscribed(true);
          }
          if (typeof remoteCamPub.setEnabled === 'function') {
            remoteCamPub.setEnabled(true);
          }
        }

        const hasActiveRemoteVid = Boolean(
          remoteCamPub?.track && !remoteCamPub.isMuted
        );
        setRemoteCamMuted(!hasActiveRemoteVid);
        setRemoteCamTrack(
          hasActiveRemoteVid ? (remoteCamPub.track as Track) : null
        );

        // 3. Remote & local screen share tracks (deterministic precedence on collision)
        const remoteScreenPub: any =
          remoteP.getTrackPublication(Track.Source.ScreenShare) ||
          allRemotePubs.find(
            (p) =>
              p.source === Track.Source.ScreenShare ||
              String(p.trackName || '')
                .toLowerCase()
                .includes('screen')
          ) ||
          allRemoteVideoPubs.find(
            (p) =>
              p.trackSid !== remoteCamPub?.trackSid &&
              p.source !== Track.Source.Camera
          );

        if (remoteScreenPub) {
          if (
            typeof remoteScreenPub.setSubscribed === 'function' &&
            !remoteScreenPub.isSubscribed
          ) {
            remoteScreenPub.setSubscribed(true);
          }
          if (typeof remoteScreenPub.setEnabled === 'function') {
            remoteScreenPub.setEnabled(true);
          }
        }

        const hasRemoteScreen = Boolean(
          remoteScreenPub?.track && !remoteScreenPub.isMuted
        );
        setRemoteScreenSharing(hasRemoteScreen);

        if (hasLocalScreen && hasRemoteScreen) {
          if (didForceTakeoverRef.current || myRoleRef.current === 'expert') {
            setScreenShareTrack(localScreenPub!.track as Track);
            setScreenShareOwner('local');
          } else {
            setScreenShareTrack(remoteScreenPub.track as Track);
            setScreenShareOwner('remote');
          }
        } else if (hasRemoteScreen) {
          setScreenShareTrack(remoteScreenPub.track as Track);
          setScreenShareOwner('remote');
        } else if (hasLocalScreen) {
          setScreenShareTrack(localScreenPub!.track as Track);
          setScreenShareOwner('local');
        } else {
          setScreenShareTrack(null);
          setScreenShareOwner(null);
        }
      } else {
        setRemoteConnected(false);
        setRemoteCamTrack(null);
        setRemoteCamMuted(true);
        setRemoteMicMuted(false);
        setRemoteScreenSharing(false);
        setRemoteHandRaised(false);

        if (hasLocalScreen) {
          setScreenShareTrack(localScreenPub!.track as Track);
          setScreenShareOwner('local');
        } else {
          setScreenShareTrack(null);
          setScreenShareOwner(null);
        }
      }

      if (bumpMediaTick) {
        setMediaRefreshTick((t) => t + 1);
      }
    },
    [ensureRemoteAudioPlaying]
  );

  // Exact-millisecond simultaneous screen-share collision tie-breaker (Mentor keeps, Learner yields)
  useEffect(() => {
    const bothSharing =
      status === 'in_call' && isScreenSharing && remoteScreenSharing;
    if (!bothSharing) {
      didForceTakeoverRef.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      const room = roomRef.current;
      if (
        room?.localParticipant.isScreenShareEnabled &&
        remoteScreenSharingRef.current &&
        !didForceTakeoverRef.current &&
        myRoleRef.current !== 'expert'
      ) {
        try {
          await room.localParticipant.setScreenShareEnabled(false);
        } catch (e) {}
        setIsScreenSharing(false);
        syncRoomTracks(room, true);
        await sendDataPacket({ type: 'screen_share_state', active: false });
        showSecurityAlertBanner(
          `${otherPeer?.name?.split(' ')[0] || 'Mentor'} is sharing their screen.`
        );
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [
    status,
    isScreenSharing,
    remoteScreenSharing,
    otherPeer?.name,
    syncRoomTracks,
    sendDataPacket,
    showSecurityAlertBanner,
  ]);

  const loadMediaDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const vids = devices.filter((d) => d.kind === 'videoinput');
      const auds = devices.filter((d) => d.kind === 'audioinput');
      setVideoDevices(vids);
      setAudioDevices(auds);
      if (vids.length > 0 && !selectedVideoDeviceId)
        setSelectedVideoDeviceId(vids[0].deviceId);
      if (auds.length > 0 && !selectedAudioDeviceId)
        setSelectedAudioDeviceId(auds[0].deviceId);
    } catch (e) {}
  }, [selectedVideoDeviceId, selectedAudioDeviceId]);

  const startCall = async () => {
    try {
      isClosingCallRef.current = false;
      hasSentLeaveRef.current = false;
      didForceTakeoverRef.current = false;
      setStatus('connecting');

      const { res, json } = await postLivekitWebApi('/livekit/web-token', {
        requestId,
        ticket,
      });

      if (!res.ok || !json?.success || !json.data?.token || !json.data?.wsUrl) {
        if (res.status === 503 || res.status === 429) {
          await reportWebEvent('quota_error', 'token_endpoint_capacity');
          setStatus('quota_exhausted');
          return;
        }
        setStatus('error');
        setErrorMessage(json?.error || 'Could not start video session.');
        return;
      }

      const { token, wsUrl, session } = json.data;
      if (session) {
        setSessionData(session);
        const cutoffMs = getHardCutoffMs(session);
        if (cutoffMs && Date.now() >= cutoffMs) {
          setStatus('completed');
          return;
        }
      }

      if (roomRef.current) {
        try {
          await roomRef.current.disconnect(true);
        } catch (e) {}
      }

      // 1:1 Reliability + Bandwidth-Capped Config (650 kbps camera cap, 1.2 Mbps screen share, DTX audio)
      const room = new Room({
        adaptiveStream: false,
        dynacast: false,
        stopLocalTrackOnUnpublish: false,
        videoCaptureDefaults: {
          resolution: CAMERA_CAPTURE_RESOLUTION,
        },
        publishDefaults: {
          simulcast: false,
          dtx: true,
          videoEncoding: {
            maxBitrate: CAMERA_MAX_BITRATE_BPS,
            maxFramerate: CAMERA_MAX_FRAMERATE,
          },
          screenShareEncoding: {
            maxBitrate: SCREEN_SHARE_MAX_BITRATE_BPS,
            maxFramerate: SCREEN_SHARE_MAX_FRAMERATE,
          },
        },
      });
      roomRef.current = room;

      room.on(RoomEvent.ParticipantConnected, () => syncRoomTracks(room, true));
      room.on(RoomEvent.ParticipantDisconnected, () => syncRoomTracks(room));
      room.on(RoomEvent.TrackPublished, (publication: any) => {
        if (typeof publication?.setSubscribed === 'function') {
          publication.setSubscribed(true);
        }
        syncRoomTracks(room, true);
      });
      room.on(RoomEvent.TrackUnpublished, () => syncRoomTracks(room, true));
      room.on(RoomEvent.LocalTrackPublished, () => syncRoomTracks(room, true));
      room.on(RoomEvent.LocalTrackUnpublished, (publication: any) => {
        if (publication?.source === Track.Source.ScreenShare) {
          didForceTakeoverRef.current = false;
          sendDataPacket({ type: 'screen_share_state', active: false });
        }
        syncRoomTracks(room, true);
      });
      room.on(RoomEvent.TrackMuted, () => syncRoomTracks(room));
      room.on(RoomEvent.TrackUnmuted, () => syncRoomTracks(room, true));
      room.on(RoomEvent.TrackStreamStateChanged, () =>
        syncRoomTracks(room, true)
      );

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) {
          track.detach().forEach((el) => el.remove());
          ensureRemoteAudioPlaying(track);
        }
        syncRoomTracks(room, true);
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((el) => el.remove());
        syncRoomTracks(room, true);
      });

      room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        const myId = room.localParticipant.identity;
        setLocalSpeaking(speakers.some((s) => s.identity === myId));
        setRemoteSpeaking(speakers.some((s) => s.identity !== myId));
      });

      room.on(RoomEvent.ConnectionStateChanged, (state) => {
        setIsReconnecting(state === ConnectionState.Reconnecting);
        if (state === ConnectionState.Connected) {
          syncRoomTracks(room, true);
        }
      });

      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        setAudioBlocked(!room.canPlaybackAudio);
      });

      room.on(RoomEvent.DataReceived, (payload: Uint8Array, participant) => {
        try {
          const rawString = new TextDecoder().decode(payload);
          const parsed = JSON.parse(rawString);

          const activeSession = sessionDataRef.current;
          const peerName =
            myRoleRef.current === 'expert'
              ? activeSession?.student?.name
              : activeSession?.expert?.name;

          if (parsed.type === 'chat' && typeof parsed.text === 'string') {
            const incomingMsg: ChatMessage = {
              id: String(parsed.id || `${Date.now()}_${Math.random()}`),
              senderIdentity: participant?.identity || 'remote',
              senderName: String(
                parsed.senderName || peerName || 'Participant'
              ).slice(0, 60),
              text: parsed.text.trim().slice(0, 500),
              timestamp: new Date().toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }),
              isLocal: false,
            };
            setMessages((prev) => [...prev.slice(-99), incomingMsg]);
            if (!chatOpenRef.current) {
              setUnreadCount((c) => c + 1);
            } else {
              setTimeout(
                () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
                100
              );
            }
          } else if (parsed.type === 'reaction') {
            setFloatingReaction({
              emoji: parsed.emoji,
              sender:
                parsed.senderName || peerName?.split(' ')[0] || 'Peer',
            });
            if (reactionTimerRef.current)
              clearTimeout(reactionTimerRef.current);
            reactionTimerRef.current = setTimeout(
              () => setFloatingReaction(null),
              3200
            );
          } else if (parsed.type === 'hand_raise') {
            setRemoteHandRaised(Boolean(parsed.raised));
          } else if (parsed.type === 'screen_share_state') {
            syncRoomTracks(room, true);
            setTimeout(() => {
              if (roomRef.current === room) {
                syncRoomTracks(room, true);
              }
            }, 350);
          } else if (parsed.type === 'screen_share_takeover' && parsed.force) {
            if (room.localParticipant.isScreenShareEnabled) {
              didForceTakeoverRef.current = false;
              room.localParticipant
                .setScreenShareEnabled(false)
                .then(() => {
                  setIsScreenSharing(false);
                  syncRoomTracks(room, true);
                  const peerFirst =
                    parsed.senderName ||
                    peerName?.split(' ')[0] ||
                    'Participant';
                  showSecurityAlertBanner(
                    `${peerFirst} started sharing their screen.`
                  );
                })
                .catch(() => {});
            }
          } else if (parsed.type === 'security_alert') {
            const peerFirst =
              parsed.senderName || peerName?.split(' ')[0] || 'Participant';
            showSecurityAlertBanner(
              `Privacy Alert: ${peerFirst} attempted a screen capture (blocked).`
            );
          }
        } catch (e) {}
      });

      room.on(RoomEvent.Disconnected, (reason?: DisconnectReason) => {
        if (isClosingCallRef.current) return;
        if (reason === DisconnectReason.DUPLICATE_IDENTITY) {
          disconnectAndEndSession('duplicate_kicked');
          return;
        }
        const cutoffMs = getHardCutoffMs(sessionDataRef.current);
        const expired = Boolean(cutoffMs && Date.now() >= cutoffMs);
        disconnectAndEndSession(expired ? 'completed' : 'ended');
      });

      await room.connect(wsUrl, token);
      setStatus('in_call');

      const joinRes = await reportWebEvent('join');
      if (joinRes?.forceDisconnect) {
        await disconnectAndEndSession('completed');
        return;
      }

      try {
        await room.localParticipant.enableCameraAndMicrophone();
      } catch (mediaErr) {}

      try {
        await room.startAudio();
      } catch (e) {
        setAudioBlocked(!room.canPlaybackAudio);
      }

      syncRoomTracks(room, true);
      loadMediaDevices();
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      if (
        msg.includes('quota') ||
        msg.includes('limit') ||
        msg.includes('capacity') ||
        msg.includes('402') ||
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('billing')
      ) {
        await reportWebEvent('quota_error', msg);
        setStatus('quota_exhausted');
        return;
      }
      setStatus('error');
      setErrorMessage(
        err?.message ||
          'Could not connect to the video room. Please allow browser camera and microphone permissions.'
      );
    }
  };

  // Rock-solid 1s session timer (enforces strict +10m hard stop) & 25s heartbeat
  useEffect(() => {
    if (status !== 'in_call') return;

    const heartbeatInterval = setInterval(async () => {
      const data = await reportWebEvent('heartbeat');
      if (data?.forceDisconnect) {
        disconnectAndEndSession('completed');
      }
    }, 25000);

    const clockInterval = setInterval(() => {
      const activeSession = sessionDataRef.current;

      if (myRoleRef.current === 'expert' || remoteConnectedRef.current) {
        setExpertWaitSeconds((prev) => prev + 1);
      }
      if (remoteConnectedRef.current) {
        setTogetherSeconds((prev) => prev + 1);
      }

      const endMs = getSessionEndMs(activeSession);
      const cutoffMs = getHardCutoffMs(activeSession);

      if (endMs) {
        const diffSec = Math.floor((endMs - Date.now()) / 1000);
        setRemainingSeconds(diffSec);

        // Strictly end session when +10m grace expires (matches Mobile App diffSec <= -600)
        if (diffSec <= -600 || (cutoffMs && Date.now() >= cutoffMs)) {
          clearInterval(clockInterval);
          clearInterval(heartbeatInterval);
          disconnectAndEndSession('completed');
        }
      }
    }, 1000);

    const handleBeforeUnload = () => {
      reportWebEvent('leave');
      try {
        roomRef.current?.disconnect(true);
      } catch (e) {}
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(heartbeatInterval);
      clearInterval(clockInterval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [status, reportWebEvent, disconnectAndEndSession]);

  const handleSendChat = async (overrideText?: string) => {
    const textToSend = (overrideText ?? draftMessage).trim();
    if (!textToSend) return;

    const msgId = `${Date.now()}_${Math.random()}`;
    const newMsg: ChatMessage = {
      id: msgId,
      senderIdentity: roomRef.current?.localParticipant.identity || 'me',
      senderName: myInfo?.name || myName || 'You',
      text: textToSend.slice(0, 500),
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      isLocal: true,
    };

    setMessages((prev) => [...prev.slice(-99), newMsg]);
    if (!overrideText) setDraftMessage('');
    setTimeout(
      () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
      80
    );

    await sendDataPacket({
      type: 'chat',
      id: msgId,
      senderName: myInfo?.name || myName || 'Participant',
      text: textToSend.slice(0, 500),
    });
  };

  const handleSendReaction = async (emoji: string) => {
    setFloatingReaction({ emoji, sender: 'You' });
    if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = setTimeout(
      () => setFloatingReaction(null),
      2800
    );
    await sendDataPacket({
      type: 'reaction',
      emoji,
      senderName: (myInfo?.name || myName).split(' ')[0],
    });
  };

  const handleToggleHandRaise = async () => {
    const nextState = !handRaised;
    setHandRaised(nextState);
    await sendDataPacket({
      type: 'hand_raise',
      raised: nextState,
      senderName: (myInfo?.name || myName).split(' ')[0],
    });
  };

  const toggleMic = async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !isMicEnabled;
    try {
      await room.localParticipant.setMicrophoneEnabled(next);
      setIsMicEnabled(room.localParticipant.isMicrophoneEnabled);
      syncRoomTracks(room);
      await sendDataPacket({
        type: 'screen_share_state',
        active: room.localParticipant.isScreenShareEnabled,
        mic: room.localParticipant.isMicrophoneEnabled,
        cam: room.localParticipant.isCameraEnabled,
      });
    } catch (e) {}
  };

  const toggleCam = async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !isCamEnabled;
    try {
      await room.localParticipant.setCameraEnabled(next);
      setIsCamEnabled(room.localParticipant.isCameraEnabled);
      syncRoomTracks(room, true);
      await sendDataPacket({
        type: 'screen_share_state',
        active: room.localParticipant.isScreenShareEnabled,
        mic: room.localParticipant.isMicrophoneEnabled,
        cam: room.localParticipant.isCameraEnabled,
      });
    } catch (e) {}
  };

  const flipOrSwitchCamera = async () => {
    const room = roomRef.current;
    if (!room) return;
    try {
      if (videoDevices.length > 1) {
        const currentIdx = videoDevices.findIndex(
          (d) => d.deviceId === selectedVideoDeviceId
        );
        const nextDevice = videoDevices[(currentIdx + 1) % videoDevices.length];
        await room.switchActiveDevice('videoinput', nextDevice.deviceId);
        setSelectedVideoDeviceId(nextDevice.deviceId);
      } else {
        const nextMode = facingMode === 'user' ? 'environment' : 'user';
        const camPub = room.localParticipant.getTrackPublication(
          Track.Source.Camera
        );
        if (camPub?.videoTrack) {
          await camPub.videoTrack.restartTrack({
            facingMode: nextMode,
            resolution: CAMERA_CAPTURE_RESOLUTION,
          });
          setFacingMode(nextMode);
        }
      }
      syncRoomTracks(room, true);
    } catch (e) {}
  };

  const toggleScreenShare = async () => {
    const room = roomRef.current;
    if (!room || isTogglingScreenShare) return;
    const next = !isScreenSharing;
    const peerAlreadySharing = remoteScreenSharingRef.current;
    setIsTogglingScreenShare(true);

    if (next) {
      didForceTakeoverRef.current = peerAlreadySharing;
      isRequestingScreenShareRef.current = true;
      setIsTabHiddenCurtain(false);
    } else {
      didForceTakeoverRef.current = false;
    }

    try {
      await room.localParticipant.setScreenShareEnabled(next, { audio: true });
      const activeNow = room.localParticipant.isScreenShareEnabled;
      if (!activeNow) {
        didForceTakeoverRef.current = false;
      }
      setIsScreenSharing(activeNow);
      syncRoomTracks(room, true);
      await sendDataPacket({ type: 'screen_share_state', active: activeNow });
      if (activeNow && peerAlreadySharing) {
        await sendDataPacket({
          type: 'screen_share_takeover',
          force: true,
          senderName: (myInfo?.name || myName).split(' ')[0],
        });
      }
    } catch (e) {
      didForceTakeoverRef.current = false;
      setIsScreenSharing(false);
      syncRoomTracks(room, true);
    } finally {
      isRequestingScreenShareRef.current = false;
      setIsTogglingScreenShare(false);
    }
  };

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const cycleLayoutMode = () => {
    if (layoutMode === 'horizontal_split') setLayoutMode('pip');
    else if (layoutMode === 'pip') setLayoutMode('vertical_split');
    else setLayoutMode('horizontal_split');
  };

  const confirmLeaveCall = async () => {
    const cutoffMs = getHardCutoffMs(sessionDataRef.current);
    const expired = Boolean(cutoffMs && Date.now() >= cutoffMs);
    await disconnectAndEndSession(expired ? 'completed' : 'ended');
  };

  // 50% Fair-Play Thresholds (Synced with Mobile App & Backend)
  const durationMins = sessionData?.durationMinutes || 30;
  const requiredTalkSec = Math.round(durationMins * 60 * 0.5);
  const requiredWaitSec = Math.round(durationMins * 60 * 0.5);
  const shortSessionRef = String(sessionData?.requestId || requestId || '')
    .slice(-6)
    .toUpperCase();
  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 120;
  const isOvertime = remainingSeconds <= 0;

  const watermarkPositionClass =
    watermarkPosIndex === 0
      ? 'top-4 left-4'
      : watermarkPosIndex === 1
      ? 'top-4 right-4'
      : watermarkPosIndex === 2
      ? 'bottom-14 left-4'
      : 'top-[44%] left-1/2 -translate-x-1/2';

  const renderAvatarCircle = (
    profile: ParticipantProfile | undefined,
    initials: string,
    imgFailed: boolean,
    onImgError: () => void,
    sizeClass: string
  ) => {
    const hasRealImg =
      Boolean(profile?.profileImage) &&
      profile?.profileImage !== 'default-avatar.png' &&
      !imgFailed;

    return (
      <div className="p-[3px] rounded-full border border-[#FBC11A]/40 inline-flex items-center justify-center mb-2.5">
        {hasRealImg ? (
          <img
            src={profile!.profileImage}
            alt={profile?.name || 'Participant'}
            onError={onImgError}
            className={`${sizeClass} rounded-full object-cover bg-[#1B2230]`}
          />
        ) : (
          <div
            className={`${sizeClass} rounded-full bg-gradient-to-br from-[#F15628] via-[#FBC11A] to-[#FBAE28] text-[#0B0E14] font-black flex items-center justify-center shadow-lg`}
          >
            {initials}
          </div>
        )}
      </div>
    );
  };

  const renderParticipantTile = (
    target: 'local' | 'remote',
    isOverlayPip = false
  ) => {
    const isLocal = target === 'local';
    const track = isLocal ? localCamTrack : remoteCamTrack;
    const hasVideo = isLocal
      ? isCamEnabled && Boolean(track)
      : !remoteCamMuted && Boolean(track);
    const micEnabled = isLocal ? isMicEnabled : !remoteMicMuted;
    const isSpeaking = isLocal ? localSpeaking : remoteSpeaking;
    const isRaised = isLocal ? handRaised : remoteHandRaised;

    const personProfile = isLocal ? myInfo : otherPeer;
    const personName = isLocal
      ? `${myInfo?.name || myName} (You)`
      : otherPeer?.name || 'Participant';
    const personRole = isLocal
      ? myRole === 'expert'
        ? 'Mentor'
        : 'Learner'
      : myRole === 'expert'
      ? 'Learner'
      : 'Mentor';
    const initials = (isLocal ? myInfo?.name || myName : otherPeer?.name || 'U')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        className={`relative w-full h-full bg-[#141923] overflow-hidden flex items-center justify-center select-none transition-all rounded-2xl ${
          isOverlayPip ? 'shadow-2xl' : ''
        } ${
          isSpeaking
            ? 'ring-2 ring-[#FBC11A] border border-[#FBC11A]'
            : isOverlayPip
            ? 'border border-[#FBC11A]/55'
            : 'border border-[#252F42]'
        }`}
      >
        {hasVideo && track ? (
          <LiveKitVideoView
            track={track}
            mirror={isLocal && facingMode === 'user'}
            contain={false}
            reattachTick={mediaRefreshTick}
          />
        ) : isLocal || remoteConnected ? (
          <div className="flex flex-col items-center justify-center p-4 text-center z-10">
            {renderAvatarCircle(
              personProfile,
              initials,
              isLocal ? localImgFailed : remoteImgFailed,
              () =>
                isLocal ? setLocalImgFailed(true) : setRemoteImgFailed(true),
              isOverlayPip
                ? 'w-11 h-11 text-sm'
                : 'w-20 h-20 md:w-24 md:h-24 text-2xl'
            )}
            {!isOverlayPip && (
              <>
                <p className="text-[#F8FAFC] font-bold text-sm md:text-base">
                  {personName}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 bg-[#1B2230] border border-[#252F42] text-[#94A3B8] text-[11px] font-semibold px-3 py-1 rounded-full">
                  <FiVideoOff className="w-3 h-3" /> Camera is off
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-5 text-center max-w-sm w-full z-10">
            <div className="relative mb-3">
              {renderAvatarCircle(
                otherPeer,
                initials,
                remoteImgFailed,
                () => setRemoteImgFailed(true),
                'w-20 h-20 md:w-24 md:h-24 text-2xl'
              )}
              <span className="absolute bottom-3 right-1 w-3.5 h-3.5 rounded-full bg-[#FBC11A] border-2 border-[#141923]" />
            </div>
            <h3 className="text-[#F8FAFC] text-base md:text-lg font-extrabold">
              {otherPeer?.name}
            </h3>
            <p className="text-[#94A3B8] text-xs mb-4">
              {otherPeer?.designation || personRole}
            </p>

            {!isOverlayPip && (
              <div className="bg-[#0B0E14] border border-[#252F42] rounded-2xl p-4 w-full space-y-2.5">
                <div className="pt-0.5">
                  <BouncingDotsLoader size={6} />
                </div>
                <p className="text-[#F8FAFC] text-xs font-bold">
                  Waiting for {otherPeer?.name?.split(' ')[0] || 'partner'} to
                  join...
                </p>
                <p className="text-[#94A3B8] text-[11px] leading-relaxed">
                  {myRole === 'expert'
                    ? `Solo Wait Timer: ${formatMMSS(
                        expertWaitSeconds
                      )} / ${formatMMSS(
                        requiredWaitSec
                      )} required (50% rule) for learner no-show payout protection.`
                    : 'Your attendance timer is active and synced live with YBC.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Participant Name & Speaking Indicator Pill */}
        <div className="absolute bottom-2.5 left-2.5 bg-[#0B0E14]/85 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center gap-1.5 max-w-[85%] border border-white/10 z-10">
          {isSpeaking && (
            <span className="w-2 h-2 rounded-full bg-[#FBC11A] animate-ping" />
          )}
          <span className="text-white text-[11px] font-bold truncate">
            {personName}
          </span>
          {!micEnabled && (
            <span className="w-4 h-4 rounded-full bg-[#EF4444] flex items-center justify-center shrink-0">
              <FiMicOff className="w-2.5 h-2.5 text-white" />
            </span>
          )}
          {isRaised && <span className="text-xs ml-0.5">✋</span>}
        </div>

        {isOverlayPip && (
          <div className="absolute top-2 right-2 bg-[#0B0E14]/80 p-1.5 rounded-full text-[#F8FAFC] border border-white/15 z-10">
            <FiRefreshCcw className="w-3 h-3" />
          </div>
        )}
      </div>
    );
  };

  const mainTarget: 'local' | 'remote' = isMainSwapped ? 'local' : 'remote';
  const pipTarget: 'local' | 'remote' = isMainSwapped ? 'remote' : 'local';

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#0B0E14] text-[#F8FAFC] flex flex-col font-sans select-none">
      <div ref={remoteAudioContainerRef} className="hidden" />

      {/* ====================================================================
          1. PRO STUDIO TOP BAR WITH ANIMATED YBC BRIDGE LOGO
      ==================================================================== */}
      <header className="h-14 px-3 md:px-5 bg-[#0B0E14]/95 backdrop-blur-md border-b border-white/[0.07] flex items-center justify-between shrink-0 z-20">
        <button
          onClick={() => status === 'in_call' && setInfoOpen(true)}
          className="flex items-center gap-2.5 text-left min-w-0 max-w-[58%] md:max-w-[60%] hover:bg-[#141923] px-2 py-1 rounded-xl transition cursor-pointer"
        >
          <div className="bg-[#141923] border border-[#252F42] px-2.5 py-1.5 rounded-xl flex items-center gap-2 shrink-0">
            <YbcBridgeWaveLogo width={36} cutoutColor="#141923" />
            <span className="hidden sm:inline-block text-[10px] font-black tracking-wider text-[#FBC11A] border-l border-[#252F42] pl-2">
              YBC
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs md:text-sm font-bold text-[#F8FAFC] truncate">
                {sessionData?.topic || 'YBC 1:1 Video Studio'}
              </span>
              {status === 'in_call' && (
                <FiShield
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isScreenSharing ? 'text-[#FBC11A]' : 'text-[#10B981]'
                  }`}
                />
              )}
              {status === 'in_call' && (
                <FiInfo className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 hidden sm:inline" />
              )}
            </div>
            <p className="text-[10px] md:text-[11px] text-[#94A3B8] font-semibold truncate">
              {isScreenSharing
                ? 'Presenting • Switch tabs/windows freely'
                : `${durationMins}m • Talked ${formatMMSS(
                    togetherSeconds
                  )}/${formatMMSS(requiredTalkSec)} (50% Rule)`}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 md:gap-2">
          {status === 'in_call' && (
            <>
              {audioBlocked && (
                <button
                  onClick={() => {
                    roomRef.current?.startAudio();
                    if (roomRef.current) syncRoomTracks(roomRef.current);
                    setAudioBlocked(false);
                  }}
                  className="bg-[#FBC11A] text-[#0B0E14] text-xs font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse cursor-pointer"
                >
                  <FiVolume2 className="w-3.5 h-3.5" /> Unmute Audio
                </button>
              )}

              <button
                onClick={() => setInfoOpen(true)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 tabular-nums cursor-pointer border transition ${
                  isOvertime
                    ? 'bg-[#EF4444] text-white border-[#EF4444]'
                    : isLowTime
                    ? 'bg-[#FBC11A] text-[#0B0E14] border-[#FBC11A]'
                    : 'bg-[#141923] text-[#F8FAFC] border-[#252F42] hover:border-[#334155]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOvertime
                      ? 'bg-white'
                      : isLowTime
                      ? 'bg-[#0B0E14]'
                      : remoteConnected
                      ? 'bg-[#10B981] animate-pulse'
                      : 'bg-[#FBC11A]'
                  }`}
                />
                {isOvertime
                  ? `+${formatMMSS(Math.abs(remainingSeconds))}`
                  : formatMMSS(remainingSeconds)}
              </button>

              <button
                onClick={cycleLayoutMode}
                title="Switch Layout (Side-by-Side / PiP / Split)"
                aria-label="Switch Layout"
                className="w-9 h-9 rounded-full bg-[#141923] hover:bg-[#1B2230] border border-[#252F42] flex items-center justify-center text-[#F8FAFC] transition cursor-pointer"
              >
                {layoutMode === 'horizontal_split' ? (
                  <FiColumns className="w-4 h-4" />
                ) : layoutMode === 'vertical_split' ? (
                  <FiGrid className="w-4 h-4" />
                ) : (
                  <FiLayers className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => {
                  loadMediaDevices();
                  setDeviceModalOpen(true);
                }}
                title="Camera & Microphone Settings"
                aria-label="Audio and Video Settings"
                className="w-9 h-9 rounded-full bg-[#141923] hover:bg-[#1B2230] border border-[#252F42] hidden sm:flex items-center justify-center text-[#F8FAFC] transition cursor-pointer"
              >
                <FiSettings className="w-4 h-4" />
              </button>

              <button
                onClick={toggleFullscreen}
                title="Toggle Fullscreen"
                aria-label="Toggle Fullscreen"
                className="w-9 h-9 rounded-full bg-[#141923] hover:bg-[#1B2230] border border-[#252F42] hidden sm:flex items-center justify-center text-[#F8FAFC] transition cursor-pointer"
              >
                {isFullscreen ? (
                  <FiMinimize2 className="w-4 h-4" />
                ) : (
                  <FiMaximize2 className="w-4 h-4" />
                )}
              </button>
            </>
          )}
        </div>
      </header>

      {/* ACTIVE LOCAL SCREEN SHARE STATUS BAR */}
      {status === 'in_call' && isScreenSharing && (
        <div className="bg-[#FBC11A]/15 border-b border-[#FBC11A]/30 px-4 py-1.5 flex items-center justify-between gap-3 shrink-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#FBC11A] animate-pulse shrink-0" />
            <p className="text-[#FDE68A] text-xs font-bold truncate">
              You are sharing your screen • Switch tabs or windows freely to
              present
            </p>
          </div>
          <button
            onClick={toggleScreenShare}
            className="bg-[#EF4444] hover:bg-red-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-lg shrink-0 cursor-pointer transition"
          >
            Stop
          </button>
        </div>
      )}

      {/* ====================================================================
          2. MAIN WORKSPACE AREA
      ==================================================================== */}
      <main className="flex-1 flex overflow-hidden relative px-2.5 md:px-4 py-2.5 gap-3">
        {(status === 'verifying' || status === 'connecting') && (
          <div className="m-auto text-center flex flex-col items-center space-y-5 px-4">
            <YbcBridgeWaveLogo width={104} cutoutColor="#0B0E14" />
            <BouncingDotsLoader size={8} />
            <div>
              <p className="text-[#F8FAFC] font-extrabold text-base">
                {status === 'verifying'
                  ? 'Verifying YBC 1:1 Link...'
                  : 'Connecting to YBC Studio...'}
              </p>
              <p className="text-[#94A3B8] text-xs mt-1">
                Preparing HD video, audio &amp; privacy shield
              </p>
            </div>
          </div>
        )}

        {status === 'waiting_window' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="m-auto max-w-md w-full bg-[#141923] border border-[#252F42] rounded-3xl p-6 text-center space-y-5 shadow-2xl"
          >
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={76} cutoutColor="#141923" />
            </div>
            <div className="w-14 h-14 rounded-2xl bg-[#FBC11A]/15 border border-[#FBC11A]/35 flex items-center justify-center mx-auto text-[#FBC11A]">
              <FiClock className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FBC11A]">
                YBC Waiting Lobby
              </span>
              <h2 className="text-xl font-extrabold mt-1">
                Room Unlocks in {countdownText || '...'}
              </h2>
              <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                Keep this tab open! The video room unlocks automatically 5
                minutes before your scheduled session with{' '}
                <strong className="text-white">
                  {otherPeer?.name || 'your partner'}
                </strong>
                .
              </p>
            </div>
            <div className="bg-[#0B0E14] border border-[#252F42] rounded-2xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Joining As:</span>
                <span className="font-bold text-white">
                  {myName} ({myRole === 'expert' ? 'Mentor' : 'Learner'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Duration:</span>
                <span className="font-bold text-[#10B981]">
                  {durationMins} Minutes
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {status === 'ready_lobby' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="m-auto max-w-lg w-full bg-[#141923] border border-[#252F42] rounded-3xl p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#252F42] pb-4 gap-3">
              <div>
                <span className="text-[11px] font-extrabold text-[#10B981] uppercase tracking-wider">
                  ● Room Unlocked &amp; Ready
                </span>
                <h2 className="text-lg md:text-xl font-extrabold mt-0.5 text-[#F8FAFC]">
                  Join as {myName} ({myRole === 'expert' ? 'Mentor' : 'Learner'}
                  )
                </h2>
              </div>
              <YbcBridgeWaveLogo width={64} cutoutColor="#141923" />
            </div>

            <div className="bg-[#0B0E14] border border-[#252F42] rounded-2xl p-4 space-y-2 text-xs">
              <p className="font-bold text-white text-sm">
                1:1 Session with {otherPeer?.name} ({otherPeer?.designation})
              </p>
              <p className="text-[#94A3B8]">Topic: {sessionData?.topic}</p>
              <p className="text-[#FBC11A] text-[11px] pt-1 leading-relaxed flex items-start gap-1.5">
                <FiLock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Strict 1:1 Security: Only 1 active device is permitted per
                  account. Joining on this browser automatically disconnects any
                  open session on your phone.
                </span>
              </p>
            </div>

            <button
              onClick={startCall}
              className="w-full py-3.5 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FiVideo className="w-4 h-4" /> Join {durationMins}m Video Session
              Now
            </button>
          </motion.div>
        )}

        {/* STATE D: ACTIVE VIDEO CALL WORKSPACE */}
        {status === 'in_call' && (
          <>
            <div className="flex-1 h-full relative flex flex-col overflow-hidden">
              {screenShareTrack ? (
                <div className="w-full h-full flex flex-col lg:flex-row gap-2.5 overflow-hidden">
                  <div className="flex-[3] h-full min-h-[260px] relative bg-[#05070A] border border-[#252F42] rounded-2xl overflow-hidden flex flex-col">
                    <div className="bg-[#141923]/95 px-3.5 py-2 flex items-center justify-between gap-2 border-b border-[#252F42] shrink-0 z-10">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#FBC11A] min-w-0">
                        <FiMonitor className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {screenShareOwner === 'local'
                            ? 'You are presenting your screen'
                            : `${
                                otherPeer?.name?.split(' ')[0] || 'Participant'
                              } is presenting their screen`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setHideFilmstripInShare((h) => !h)}
                          className="inline-flex items-center gap-1.5 bg-[#1B2230] hover:bg-[#252F42] border border-[#252F42] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg cursor-pointer transition"
                        >
                          {hideFilmstripInShare ? (
                            <>
                              <FiMinimize2 className="w-3 h-3" /> Show Cams
                            </>
                          ) : (
                            <>
                              <FiMaximize2 className="w-3 h-3" /> Full View
                            </>
                          )}
                        </button>
                        {isScreenSharing && (
                          <button
                            onClick={toggleScreenShare}
                            className="bg-[#EF4444] hover:bg-red-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-lg cursor-pointer transition"
                          >
                            Stop
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 relative w-full min-h-[220px]">
                      <LiveKitVideoView
                        track={screenShareTrack}
                        contain={true}
                        reattachTick={mediaRefreshTick}
                      />
                    </div>
                  </div>

                  {!hideFilmstripInShare && (
                    <div className="flex-1 lg:max-w-[270px] flex flex-row lg:flex-col gap-2.5 h-32 lg:h-full shrink-0">
                      <div className="flex-1 relative">
                        {renderParticipantTile('remote', false)}
                      </div>
                      <div className="flex-1 relative">
                        {renderParticipantTile('local', true)}
                      </div>
                    </div>
                  )}
                </div>
              ) : layoutMode === 'horizontal_split' ? (
                <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="w-full h-full min-h-0 relative">
                    {renderParticipantTile('remote', false)}
                  </div>
                  <div className="w-full h-full min-h-0 relative">
                    {renderParticipantTile('local', false)}
                  </div>
                </div>
              ) : layoutMode === 'vertical_split' ? (
                <div className="w-full h-full grid grid-rows-2 gap-2.5">
                  <div className="w-full h-full min-h-0 relative">
                    {renderParticipantTile('remote', false)}
                  </div>
                  <div className="w-full h-full min-h-0 relative">
                    {renderParticipantTile('local', false)}
                  </div>
                </div>
              ) : (
                <div className="w-full h-full relative">
                  {renderParticipantTile(mainTarget, false)}
                  <button
                    onClick={() => setIsMainSwapped(!isMainSwapped)}
                    title="Click to swap main and corner video"
                    className="absolute bottom-3.5 right-3.5 w-28 h-40 sm:w-44 sm:h-28 md:w-56 md:h-36 z-20 cursor-pointer focus:outline-none transition-transform hover:scale-[1.02]"
                  >
                    {renderParticipantTile(pipTarget, true)}
                  </button>
                </div>
              )}

              {/* SUBTLE ANTI-PIRACY MOVING WATERMARK */}
              <div
                className={`pointer-events-none absolute z-20 bg-black/20 px-2.5 py-1 rounded-md ${watermarkPositionClass}`}
              >
                <span className="text-white/25 text-[10px] font-bold tracking-wide">
                  YBC • Protected 1:1 •{' '}
                  {(myInfo?.name || myName).split(' ')[0]} • #{shortSessionRef}
                </span>
              </div>

              {/* REAL-TIME PRIVACY / SCREEN-SHARE NOTICE TOAST */}
              <AnimatePresence>
                {securityBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    className="absolute top-3 left-1/2 -translate-x-1/2 max-w-md w-[92%] bg-red-600/95 text-white px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2.5 shadow-2xl z-30"
                  >
                    <FiShield className="w-4 h-4 shrink-0" />
                    <span>{securityBanner}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {isReconnecting && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#FBC11A] text-[#0B0E14] px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-2 shadow-lg z-30">
                  <div className="w-3.5 h-3.5 border-2 border-[#0B0E14] border-t-transparent rounded-full animate-spin" />
                  Reconnecting to network...
                </div>
              )}

              <AnimatePresence>
                {floatingReaction && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="absolute bottom-5 left-5 bg-[#141923]/95 border border-[#252F42] px-4 py-2 rounded-full flex items-center gap-2.5 shadow-2xl z-30"
                  >
                    <span className="text-2xl">{floatingReaction.emoji}</span>
                    <span className="text-xs font-bold text-[#F8FAFC]">
                      {floatingReaction.sender}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* REAL-TIME CHAT DRAWER */}
            <AnimatePresence>
              {chatOpen && (
                <motion.aside
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="fixed inset-x-3 bottom-3 top-16 lg:static lg:w-[350px] bg-[#0B0E14] border border-[#252F42] rounded-3xl lg:rounded-2xl flex flex-col z-40 shadow-2xl overflow-hidden shrink-0"
                >
                  <div className="px-4 py-3.5 border-b border-[#252F42] flex items-center justify-between bg-[#141923]">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#F8FAFC]">
                        In-Call Messages
                      </h3>
                      <p className="text-[11px] text-[#94A3B8]">
                        Synced live with YBC mobile app
                      </p>
                    </div>
                    <button
                      onClick={() => setChatOpen(false)}
                      aria-label="Close Chat"
                      className="w-9 h-9 rounded-full bg-[#1B2230] hover:bg-[#252F42] flex items-center justify-center cursor-pointer border border-[#252F42]"
                    >
                      <FiX className="w-4 h-4 text-[#F8FAFC]" />
                    </button>
                  </div>

                  <div className="px-3.5 py-2.5 border-b border-[#252F42]/70 flex gap-1.5 overflow-x-auto hide-scrollbar shrink-0">
                    {QUICK_CHAT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSendChat(chip)}
                        className="bg-[#141923] hover:bg-[#1B2230] text-[#FBC11A] border border-[#252F42] px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-[#94A3B8] text-xs px-4">
                        <FiMessageSquare className="w-8 h-8 mb-2 opacity-45" />
                        <p>
                          No messages yet. Share links, notes, or questions
                          here!
                        </p>
                      </div>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                            m.isLocal
                              ? 'ml-auto bg-[#FBC11A] text-[#0B0E14] rounded-br-sm font-semibold'
                              : 'mr-auto bg-[#141923] text-[#F8FAFC] border border-[#252F42] rounded-bl-sm'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between gap-3 mb-0.5 text-[10px] ${
                              m.isLocal ? 'text-[#1E293B]' : 'text-[#94A3B8]'
                            }`}
                          >
                            <span className="font-extrabold">
                              {m.isLocal ? 'You' : m.senderName}
                            </span>
                            <span className="opacity-80">{m.timestamp}</span>
                          </div>
                          <p className="leading-relaxed break-words">
                            {m.text}
                          </p>
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <div className="px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#252F42] bg-[#0B0E14]">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendChat();
                      }}
                      className="flex items-center gap-2 bg-[#141923] border border-[#252F42] rounded-full pl-4 pr-1.5 py-1.5 focus-within:border-[#FBC11A]/60 transition"
                    >
                      <input
                        type="text"
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
                        placeholder="Send a message..."
                        className="flex-1 bg-transparent text-[#F8FAFC] placeholder-[#94A3B8] text-xs py-1.5 focus:outline-none min-w-0"
                      />
                      <button
                        type="submit"
                        disabled={!draftMessage.trim()}
                        aria-label="Send Message"
                        className="w-9 h-9 rounded-full bg-[#FBC11A] disabled:opacity-40 text-[#0B0E14] flex items-center justify-center shrink-0 cursor-pointer transition hover:bg-[#fcd04c]"
                      >
                        <FiSend className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>
          </>
        )}

        {/* STATE E: DUPLICATE IDENTITY KICKED */}
        {status === 'duplicate_kicked' && (
          <div className="m-auto max-w-md w-full bg-[#141923] border border-[#FBC11A]/45 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={68} cutoutColor="#141923" />
            </div>
            <FiAlertTriangle className="w-11 h-11 text-[#FBC11A] mx-auto" />
            <h2 className="text-lg font-extrabold">
              Connected on Another Device
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Your account joined this session from another tab or mobile
              device. For strict 1:1 mentorship security, only one active
              connection is allowed per participant.
            </p>
            <button
              onClick={startCall}
              className="w-full py-3 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs cursor-pointer transition"
            >
              Switch Call to This Screen
            </button>
          </div>
        )}

        {/* STATE F: CAPACITY / QUOTA FALLBACK */}
        {status === 'quota_exhausted' && (
          <div className="m-auto max-w-md w-full bg-[#141923] border border-[#60A5FA]/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={68} cutoutColor="#141923" />
            </div>
            <FiShield className="w-11 h-11 text-[#60A5FA] mx-auto" />
            <h2 className="text-lg font-extrabold">
              High Video Traffic — Your Booking is 100% Protected
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Video capacity is temporarily busy. We have automatically paused
              no-show penalties on this booking so neither the learner nor the
              mentor loses money or ratings.
            </p>
            <button
              onClick={verifyTicketAndFetchSession}
              className="w-full py-3 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <FiRefreshCw className="w-4 h-4" /> Retry Video Connection
            </button>
          </div>
        )}

        {/* STATE G: MANUALLY LEFT WHILE SESSION WINDOW IS STILL ACTIVE */}
        {status === 'ended' && (
          <div className="m-auto max-w-md w-full bg-[#141923] border border-[#252F42] rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={68} cutoutColor="#141923" />
            </div>
            <FiCheckCircle className="w-11 h-11 text-[#10B981] mx-auto" />
            <h2 className="text-lg font-extrabold">
              You Left the Video Studio
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Your accumulated talk time ({formatMMSS(togetherSeconds)}) has
              been saved to your YBC account. You can rejoin below while the
              session window (+10m grace) is active, or rate &amp; review inside
              the YBC app.
            </p>
            <button
              onClick={verifyTicketAndFetchSession}
              className="w-full py-3 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs cursor-pointer transition"
            >
              Rejoin Video Studio
            </button>
          </div>
        )}

        {/* STATE G2: SESSION CONCLUDED (+10M GRACE ENDED — MATCHES MOBILE APP) */}
        {status === 'completed' && (
          <div className="m-auto max-w-md w-full bg-[#141923] border border-[#10B981]/35 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={68} cutoutColor="#141923" />
            </div>
            <div className="w-16 h-16 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto">
              <FiCheckCircle className="w-9 h-9 text-[#10B981]" />
            </div>
            <h2 className="text-lg font-extrabold text-[#F8FAFC]">
              Session Concluded
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Your {durationMins}-minute 1:1 session
              {sessionData?.topic ? ` on "${sessionData.topic}"` : ''} and its
              10-minute grace window have ended. Your talk time (
              {formatMMSS(togetherSeconds)}) is saved—open the YBC mobile app to
              {myRole === 'student'
                ? ' rate & review your mentor.'
                : ' check your Bookings & Wallet.'}
            </p>
            <a
              href="https://ybconnect.in"
              className="block w-full py-3 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs transition"
            >
              Back to YBC Home
            </a>
          </div>
        )}

        {/* STATE H: ERROR */}
        {status === 'error' && (
          <div className="m-auto max-w-md w-full bg-[#141923] border border-[#EF4444]/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-center">
              <YbcBridgeWaveLogo width={68} cutoutColor="#141923" />
            </div>
            <FiAlertTriangle className="w-11 h-11 text-[#EF4444] mx-auto" />
            <h2 className="text-lg font-extrabold">Unable to Join Session</h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {errorMessage}
            </p>
            <button
              onClick={verifyTicketAndFetchSession}
              className="w-full py-3 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs cursor-pointer transition"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      {/* ====================================================================
          3. REACTION STRIP + FLOATING STUDIO CONTROL DOCK
      ==================================================================== */}
      {status === 'in_call' && (
        <footer className="px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-1 bg-[#0B0E14] flex flex-col items-center gap-2 shrink-0 z-20">
          <div className="flex items-center gap-1.5 md:gap-2 overflow-x-auto hide-scrollbar max-w-full px-1">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSendReaction(emoji)}
                className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#141923] hover:bg-[#1B2230] border border-[#252F42] flex items-center justify-center text-sm md:text-base transition cursor-pointer shrink-0"
              >
                {emoji}
              </button>
            ))}
            <button
              onClick={handleToggleHandRaise}
              className={`h-8 md:h-9 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
                handRaised
                  ? 'bg-[#FBC11A] text-[#0B0E14] border-[#FBC11A] font-extrabold'
                  : 'bg-[#141923] hover:bg-[#1B2230] text-[#F8FAFC] border-[#252F42]'
              }`}
            >
              <span>✋</span>
              <span>{handRaised ? 'Lower' : 'Raise Hand'}</span>
            </button>
          </div>

          <div className="bg-[#141923]/95 backdrop-blur-md border border-[#252F42] px-3 sm:px-4 py-2 rounded-full flex items-center gap-2 sm:gap-3 shadow-2xl max-w-full">
            <button
              onClick={toggleMic}
              title={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
              aria-label={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition cursor-pointer border ${
                isMicEnabled
                  ? 'bg-[#1B2230] hover:bg-[#252F42] border-white/[0.06] text-white'
                  : 'bg-[#EF4444] border-[#EF4444] text-white'
              }`}
            >
              {isMicEnabled ? (
                <FiMic className="w-5 h-5" />
              ) : (
                <FiMicOff className="w-5 h-5" />
              )}
            </button>

            <button
              onClick={toggleCam}
              title={isCamEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
              aria-label={isCamEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition cursor-pointer border ${
                isCamEnabled
                  ? 'bg-[#1B2230] hover:bg-[#252F42] border-white/[0.06] text-white'
                  : 'bg-[#EF4444] border-[#EF4444] text-white'
              }`}
            >
              {isCamEnabled ? (
                <FiVideo className="w-5 h-5" />
              ) : (
                <FiVideoOff className="w-5 h-5" />
              )}
            </button>

            <button
              onClick={flipOrSwitchCamera}
              title="Switch Camera"
              aria-label="Switch Camera"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#1B2230] hover:bg-[#252F42] border border-white/[0.06] text-white flex items-center justify-center transition cursor-pointer"
            >
              <FiRefreshCcw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleScreenShare}
              disabled={isTogglingScreenShare}
              title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
              className={`h-10 sm:h-11 px-3 sm:px-3.5 rounded-full flex items-center gap-2 text-xs font-extrabold transition cursor-pointer border disabled:opacity-60 ${
                isScreenSharing
                  ? 'bg-[#FBC11A] text-[#0B0E14] border-[#FBC11A]'
                  : 'bg-[#1B2230] hover:bg-[#252F42] border-white/[0.06] text-white'
              }`}
            >
              <FiMonitor className="w-4 h-4" />
              <span className="hidden sm:inline">
                {isTogglingScreenShare
                  ? 'Starting...'
                  : isScreenSharing
                  ? 'Stop Share'
                  : 'Share Screen'}
              </span>
            </button>

            <button
              onClick={() => setChatOpen(!chatOpen)}
              title="In-Call Chat"
              aria-label="In-Call Chat"
              className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition cursor-pointer border ${
                chatOpen
                  ? 'bg-[#60A5FA] text-[#0B0E14] border-[#60A5FA]'
                  : 'bg-[#1B2230] hover:bg-[#252F42] border-white/[0.06] text-white'
              }`}
            >
              <FiMessageSquare className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center border-2 border-[#141923]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setLeaveConfirmOpen(true)}
              title="Leave Call"
              aria-label="Leave Call"
              className="h-10 sm:h-11 px-4 sm:px-5 rounded-full bg-[#EF4444] hover:bg-red-600 text-white font-extrabold text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <FiPhoneOff className="w-4 h-4" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </footer>
      )}

      {/* TAB-HIDDEN PRIVACY CURTAIN (AUTO-PAUSED WHILE SCREEN SHARING) */}
      {isTabHiddenCurtain && status === 'in_call' && (
        <div className="fixed inset-0 bg-[#0B0E14] z-[999] flex flex-col items-center justify-center text-center px-6">
          <YbcBridgeWaveLogo width={90} cutoutColor="#0B0E14" />
          <div className="w-16 h-16 rounded-full bg-[#10B981]/15 border border-[#10B981]/45 flex items-center justify-center mt-5 mb-3">
            <FiShield className="w-8 h-8 text-[#10B981]" />
          </div>
          <h3 className="text-lg font-extrabold text-[#F8FAFC]">
            1:1 Session Protected
          </h3>
          <p className="text-xs text-[#94A3B8] max-w-xs mt-1.5 leading-relaxed">
            Video frames are shielded while this tab is hidden to protect
            session privacy.
          </p>
        </div>
      )}

      {/* ====================================================================
          MODAL 1: SESSION, PRIVACY SHIELD & 50% FAIR-PLAY ATTENDANCE STATUS
      ==================================================================== */}
      <AnimatePresence>
        {infoOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-lg w-full bg-[#0B0E14] border border-[#252F42] rounded-3xl p-5 md:p-6 space-y-3.5 shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#252F42] pb-3">
                <h3 className="text-base font-extrabold text-[#F8FAFC]">
                  Session &amp; Privacy Shield
                </h3>
                <button
                  onClick={() => setInfoOpen(false)}
                  aria-label="Close Session Info"
                  className="w-8 h-8 rounded-full bg-[#141923] border border-[#252F42] flex items-center justify-center cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`rounded-2xl p-4 border space-y-1 ${
                  isScreenSharing
                    ? 'bg-[#FBC11A]/10 border-[#FBC11A]/40'
                    : 'bg-[#10B981]/10 border-[#10B981]/35'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isScreenSharing ? (
                    <FiMonitor className="w-4 h-4 text-[#FBC11A]" />
                  ) : (
                    <FiShield className="w-4 h-4 text-[#10B981]" />
                  )}
                  <p
                    className={`text-xs font-extrabold ${
                      isScreenSharing ? 'text-[#FBC11A]' : 'text-[#10B981]'
                    }`}
                  >
                    {isScreenSharing
                      ? 'Screen Share Active (Switch Tabs Freely)'
                      : '1:1 Privacy Shield Active'}
                  </p>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {isScreenSharing
                    ? 'You can switch tabs or windows freely while presenting. Privacy protection automatically resumes when you stop sharing.'
                    : 'Private 1:1 session with moving session watermark, single-device lock, and capture deterrence.'}
                </p>
              </div>

              <div className="bg-[#141923] border border-[#252F42] rounded-2xl p-4 space-y-1">
                <p className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-wider">
                  SESSION TOPIC
                </p>
                <p className="text-sm font-extrabold text-white">
                  {sessionData?.topic}
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Booked Package: {durationMins} Minutes • ₹
                  {sessionData?.amount} • +10m Rejoin Grace
                </p>
              </div>

              <div className="bg-[#141923] border border-[#252F42] rounded-2xl p-4 space-y-1">
                <p className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-wider">
                  1. SIMULTANEOUS TALK TIME (50% COMPLETION RULE)
                </p>
                <p
                  className={`text-base font-extrabold ${
                    togetherSeconds >= requiredTalkSec
                      ? 'text-[#10B981]'
                      : 'text-[#60A5FA]'
                  }`}
                >
                  {formatMMSS(togetherSeconds)} / {formatMMSS(requiredTalkSec)}{' '}
                  required
                </p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {togetherSeconds >= requiredTalkSec
                    ? '✅ 50% talk-time threshold reached! Session is verified as completed.'
                    : 'Saved across reconnects. Both Mentor and Learner must talk together for at least 50% of the booked duration.'}
                </p>
              </div>

              <div className="bg-[#141923] border border-[#252F42] rounded-2xl p-4 space-y-1">
                <p className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-wider">
                  2. MENTOR WAIT PROTECTION (50% SOLO WAIT RULE)
                </p>
                <p
                  className={`text-base font-extrabold ${
                    expertWaitSeconds >= requiredWaitSec
                      ? 'text-[#10B981]'
                      : 'text-[#FBC11A]'
                  }`}
                >
                  {formatMMSS(expertWaitSeconds)} /{' '}
                  {formatMMSS(requiredWaitSec)} waited
                </p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {expertWaitSeconds >= requiredWaitSec
                    ? '✅ Mentor wait requirement met! Even if the learner never joins or leaves early, mentor payout is protected.'
                    : `If the learner does not show up, the mentor must join on time and stay for at least ${formatMMSS(
                        requiredWaitSec
                      )} (50%) to claim a learner no-show payout.`}
                </p>
              </div>

              <div className="bg-[#141923] border border-[#252F42] rounded-2xl p-4 space-y-2">
                <p className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-wider">
                  STAGE LAYOUT MODE
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'horizontal_split', label: 'Side-by-Side' },
                      { id: 'pip', label: 'Floating PiP' },
                      { id: 'vertical_split', label: 'Vertical Split' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setLayoutMode(opt.id);
                        setInfoOpen(false);
                      }}
                      className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        layoutMode === opt.id
                          ? 'bg-[#FBC11A] text-[#0B0E14] border-[#FBC11A] font-extrabold'
                          : 'bg-[#0B0E14] text-[#F8FAFC] border-[#252F42]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MODAL 2: CAMERA & MICROPHONE DEVICE SELECTOR
      ==================================================================== */}
      <AnimatePresence>
        {deviceModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full bg-[#0B0E14] border border-[#252F42] rounded-3xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#252F42] pb-3">
                <h3 className="text-base font-extrabold">
                  Audio &amp; Video Settings
                </h3>
                <button
                  onClick={() => setDeviceModalOpen(false)}
                  aria-label="Close Settings"
                  className="w-8 h-8 rounded-full bg-[#141923] border border-[#252F42] flex items-center justify-center cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#94A3B8] font-bold mb-1.5">
                    Camera
                  </label>
                  <select
                    value={selectedVideoDeviceId}
                    onChange={async (e) => {
                      const id = e.target.value;
                      setSelectedVideoDeviceId(id);
                      await roomRef.current?.switchActiveDevice(
                        'videoinput',
                        id
                      );
                      if (roomRef.current)
                        syncRoomTracks(roomRef.current, true);
                    }}
                    className="w-full bg-[#141923] border border-[#252F42] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#FBC11A]"
                  >
                    {videoDevices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#94A3B8] font-bold mb-1.5">
                    Microphone
                  </label>
                  <select
                    value={selectedAudioDeviceId}
                    onChange={async (e) => {
                      const id = e.target.value;
                      setSelectedAudioDeviceId(id);
                      await roomRef.current?.switchActiveDevice(
                        'audioinput',
                        id
                      );
                    }}
                    className="w-full bg-[#141923] border border-[#252F42] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#FBC11A]"
                  >
                    {audioDevices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Microphone ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={() => setDeviceModalOpen(false)}
                className="w-full py-2.5 rounded-2xl bg-[#FBC11A] hover:bg-[#fcd04c] text-[#0B0E14] font-black text-xs cursor-pointer transition"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MODAL 3: LEAVE CONFIRMATION
      ==================================================================== */}
      <AnimatePresence>
        {leaveConfirmOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-sm w-full bg-[#141923] border border-[#252F42] rounded-3xl p-6 space-y-4 text-center shadow-2xl"
            >
              <div className="flex justify-center">
                <YbcBridgeWaveLogo width={56} cutoutColor="#141923" />
              </div>
              <h3 className="text-base font-extrabold text-white">
                Leave Video Call?
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {myRole === 'expert' &&
                !remoteConnected &&
                expertWaitSeconds < requiredWaitSec
                  ? `The learner has not joined yet. Stay until your Solo Wait Time reaches ${formatMMSS(
                      requiredWaitSec
                    )} (currently ${formatMMSS(
                      expertWaitSeconds
                    )}) to secure a learner no-show payout.`
                  : 'You can rejoin while the session time window (+10m grace) is active. Your accumulated talk time is saved.'}
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => setLeaveConfirmOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-[#1B2230] border border-[#252F42] text-white font-bold text-xs cursor-pointer"
                >
                  Stay in Call
                </button>
                <button
                  onClick={confirmLeaveCall}
                  className="flex-1 py-2.5 rounded-2xl bg-[#EF4444] hover:bg-red-600 text-white font-extrabold text-xs cursor-pointer"
                >
                  Leave Call
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MeetPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen bg-[#0B0E14] text-[#F8FAFC] flex flex-col items-center justify-center gap-4 font-bold text-sm">
          <YbcBridgeWaveLogo width={92} cutoutColor="#0B0E14" />
          <BouncingDotsLoader size={8} />
          <span className="text-xs text-[#94A3B8]">
            Loading YBC 1:1 Studio...
          </span>
        </div>
      }
    >
      <MeetRoomContent />
    </Suspense>
  );
}
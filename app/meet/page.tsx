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
  FiSmile,
} from 'react-icons/fi';

const RAW_ENV_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://api.ybconnect.in'
).replace(/\/+$/, '');

const ROOT_API_ORIGIN = RAW_ENV_URL.replace(/\/api(\/v1)?$/, '');

const CANDIDATE_API_BASES = Array.from(
  new Set([
    `${ROOT_API_ORIGIN}/api/v1`,
    `${ROOT_API_ORIGIN}/api`,
    RAW_ENV_URL,
    'https://api.ybconnect.in/api/v1',
    'https://api.ybconnect.in/api',
    'https://api.ybconnect.in',
  ])
);

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.ybconnect.app';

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
  cutoutColor = '#111215',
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
        contain ? 'object-contain bg-[#090A0C]' : 'object-cover'
      } ${mirror ? '-scale-x-100' : ''}`}
    />
  );
}

// ============================================================================
// MAIN ZOOM-STYLE MEET STUDIO COMPONENT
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
  const [reactionsOpen, setReactionsOpen] = useState<boolean>(false);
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
      setReactionsOpen(false);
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
        'Missing session ID or security ticket. Please open the link from your booking confirmation or YBC app.'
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
    setReactionsOpen(false);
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
    setReactionsOpen(false);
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
      ? 'top-14 left-4'
      : watermarkPosIndex === 1
      ? 'top-14 right-4'
      : watermarkPosIndex === 2
      ? 'bottom-12 left-4'
      : 'top-[46%] left-1/2 -translate-x-1/2';

  const layoutLabel =
    layoutMode === 'horizontal_split'
      ? 'Gallery'
      : layoutMode === 'pip'
      ? 'Speaker'
      : 'Split';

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
      <div className="p-[2px] rounded-full border border-white/15 inline-flex items-center justify-center mb-3">
        {hasRealImg ? (
          <img
            src={profile!.profileImage}
            alt={profile?.name || 'Participant'}
            onError={onImgError}
            className={`${sizeClass} rounded-full object-cover bg-[#252830]`}
          />
        ) : (
          <div
            className={`${sizeClass} rounded-full bg-[#262933] text-white font-semibold flex items-center justify-center tracking-wide border border-white/10`}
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
        className={`relative w-full h-full bg-[#1B1D22] overflow-hidden flex items-center justify-center select-none transition-all rounded-xl ${
          isOverlayPip ? 'shadow-[0_12px_40px_rgba(0,0,0,0.65)]' : ''
        } ${
          isSpeaking
            ? 'ring-2 ring-[#22C55E] border border-[#22C55E]'
            : isOverlayPip
            ? 'border border-white/20'
            : 'border border-white/[0.07]'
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
                <p className="text-[#F1F5F9] font-semibold text-sm md:text-base">
                  {personName}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 bg-white/[0.06] border border-white/[0.08] text-[#9CA3AF] text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                  <FiVideoOff className="w-3 h-3" /> Video off
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center max-w-sm w-full z-10">
            <div className="relative mb-1">
              {renderAvatarCircle(
                otherPeer,
                initials,
                remoteImgFailed,
                () => setRemoteImgFailed(true),
                'w-20 h-20 md:w-24 md:h-24 text-2xl'
              )}
              <span className="absolute bottom-3.5 right-1 w-3 h-3 rounded-full bg-[#FBC11A] border-2 border-[#1B1D22]" />
            </div>
            <h3 className="text-white text-base font-semibold">
              {otherPeer?.name}
            </h3>
            <p className="text-[#9CA3AF] text-xs mb-4">
              {otherPeer?.designation || personRole}
            </p>

            {!isOverlayPip && (
              <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 w-full space-y-2">
                <div className="pt-0.5">
                  <BouncingDotsLoader size={6} />
                </div>
                <p className="text-[#F1F5F9] text-xs font-semibold">
                  Waiting for {otherPeer?.name?.split(' ')[0] || 'partner'} to
                  join...
                </p>
                <p className="text-[#9CA3AF] text-[11px] leading-relaxed">
                  {myRole === 'expert'
                    ? `Solo Wait Timer: ${formatMMSS(
                        expertWaitSeconds
                      )} / ${formatMMSS(
                        requiredWaitSec
                      )} required (50% rule) for no-show payout protection.`
                    : 'Your attendance timer is active and synced live with YBC.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Zoom-Style Lower-Left Nameplate */}
        <div className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md flex items-center gap-1.5 max-w-[82%] z-10">
          {!micEnabled ? (
            <FiMicOff className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
          ) : isSpeaking ? (
            <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
          ) : null}
          <span className="text-white text-[11px] font-medium truncate">
            {personName}
          </span>
          {isRaised && <span className="text-xs ml-0.5">✋</span>}
        </div>

        {/* Raised Hand Corner Pill (Zoom style) */}
        {isRaised && !isOverlayPip && (
          <div className="absolute top-3 left-3 bg-[#FBC11A] text-[#111215] px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 shadow-lg z-10">
            <span>✋</span> Hand Raised
          </div>
        )}

        {isOverlayPip && (
          <div className="absolute top-2 right-2 bg-black/70 p-1.5 rounded-md text-white/90 border border-white/10 z-10">
            <FiRefreshCcw className="w-3 h-3" />
          </div>
        )}
      </div>
    );
  };

  const mainTarget: 'local' | 'remote' = isMainSwapped ? 'local' : 'remote';
  const pipTarget: 'local' | 'remote' = isMainSwapped ? 'remote' : 'local';

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#111215] text-[#F1F5F9] flex flex-col font-sans select-none">
      <div ref={remoteAudioContainerRef} className="hidden" />

      {/* ====================================================================
          MAIN FULL-BLEED WORKSPACE (NO TOP HEADER BAR — ZOOM DESKTOP FEEL)
      ==================================================================== */}
      <main className="flex-1 flex overflow-hidden relative min-h-0">
        {/* PRE-CALL / POST-CALL SUBTLE CORNER BRAND MARK (NO HEAVY HEADER) */}
        {status !== 'in_call' && (
          <div className="absolute top-4 left-5 z-20 flex items-center gap-2.5 opacity-90">
            <YbcBridgeWaveLogo width={34} cutoutColor="#111215" />
            <span className="text-xs font-bold tracking-wide text-white/80">
              YBC Video Studio
            </span>
          </div>
        )}

        {/* STATE A: VERIFYING / CONNECTING */}
        {(status === 'verifying' || status === 'connecting') && (
          <div className="m-auto text-center flex flex-col items-center space-y-5 px-4">
            <YbcBridgeWaveLogo width={96} cutoutColor="#111215" />
            <BouncingDotsLoader size={8} />
            <div>
              <p className="text-white font-semibold text-base">
                {status === 'verifying'
                  ? 'Verifying secure meeting link...'
                  : 'Joining 1:1 Video Room...'}
              </p>
              <p className="text-[#9CA3AF] text-xs mt-1">
                Setting up encrypted HD video, audio &amp; privacy controls
              </p>
            </div>
          </div>
        )}

        {/* STATE B: WAITING ROOM */}
        {status === 'waiting_window' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 text-center space-y-5 shadow-2xl"
          >
            <div className="w-12 h-12 rounded-xl bg-[#0E72ED]/15 border border-[#0E72ED]/35 flex items-center justify-center mx-auto text-[#3B82F6]">
              <FiClock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FBC11A]">
                Waiting Room
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                Meeting opens in {countdownText || '...'}
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-2 leading-relaxed">
                Keep this tab open. Your 1:1 room unlocks automatically 5
                minutes before the scheduled start with{' '}
                <strong className="text-white">
                  {otherPeer?.name || 'your partner'}
                </strong>
                .
              </p>
            </div>
            <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#9CA3AF]">Topic</span>
                <span className="font-semibold text-white truncate max-w-[65%] text-right">
                  {sessionData?.topic || '1:1 Session'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9CA3AF]">Joining As</span>
                <span className="font-semibold text-white">
                  {myName} ({myRole === 'expert' ? 'Mentor' : 'Learner'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9CA3AF]">Duration</span>
                <span className="font-semibold text-[#22C55E]">
                  {durationMins} Minutes
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* STATE C: ZOOM-STYLE PRE-JOIN LOBBY */}
        {status === 'ready_lobby' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#22C55E]">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                  Room Unlocked &amp; Ready
                </span>
                <h2 className="text-lg font-bold mt-1 text-white">
                  {sessionData?.topic || '1:1 Mentorship Session'}
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  With {otherPeer?.name} ({otherPeer?.designation})
                </p>
              </div>
              <span className="rounded-lg bg-white/[0.06] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white shrink-0">
                {durationMins} min
              </span>
            </div>

            <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#9CA3AF]">Joining as</span>
                <span className="font-semibold text-white">
                  {myName} • {myRole === 'expert' ? 'Mentor' : 'Learner'}
                </span>
              </div>
              <p className="text-[#9CA3AF] text-[11px] pt-2 border-t border-white/[0.07] leading-relaxed flex items-start gap-2">
                <FiLock className="w-3.5 h-3.5 text-[#FBC11A] shrink-0 mt-0.5" />
                <span>
                  1:1 Encrypted Session. Joining on this browser automatically
                  disconnects any open session on another device.
                </span>
              </p>
            </div>

            <button
              onClick={startCall}
              className="w-full py-3 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FiVideo className="w-4 h-4" /> Join Meeting
            </button>
          </motion.div>
        )}

        {/* STATE D: ACTIVE ZOOM-STYLE VIDEO WORKSPACE */}
        {status === 'in_call' && (
          <>
            <div className="flex-1 h-full relative flex flex-col overflow-hidden p-2.5 sm:p-3.5">
              {/* FLOATING TOP-LEFT OVERLAY (ZOOM ENCRYPTION SHIELD + TOPIC + LIVE TIMER) */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 max-w-[62%]">
                <button
                  onClick={() => setInfoOpen(true)}
                  title="Meeting Info & 50% Fair-Play Status"
                  className="bg-black/65 hover:bg-black/80 backdrop-blur-md border border-white/10 h-8 px-2.5 rounded-lg flex items-center gap-2 transition cursor-pointer min-w-0"
                >
                  <FiShield
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isScreenSharing ? 'text-[#FBC11A]' : 'text-[#22C55E]'
                    }`}
                  />
                  <span className="text-[11px] font-semibold text-white truncate hidden sm:inline max-w-[190px]">
                    {sessionData?.topic || 'YBC 1:1'}
                  </span>
                  <span
                    className={`text-[11px] font-bold tabular-nums pl-1.5 sm:border-l sm:border-white/15 shrink-0 ${
                      isOvertime
                        ? 'text-[#EF4444]'
                        : isLowTime
                        ? 'text-[#FBC11A]'
                        : 'text-[#E2E8F0]'
                    }`}
                  >
                    {isOvertime
                      ? `+${formatMMSS(Math.abs(remainingSeconds))}`
                      : formatMMSS(remainingSeconds)}
                  </span>
                </button>
              </div>

              {/* FLOATING TOP-CENTER SCREEN SHARE PILL (AUTHENTIC ZOOM GREEN/RED BAR) */}
              {isScreenSharing && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center overflow-hidden rounded-lg shadow-xl border border-white/10">
                  <div className="bg-[#22C55E] text-[#052E16] px-3 py-1.5 text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap">
                    <FiMonitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">You are screen sharing</span>
                    <span className="sm:hidden">Sharing</span>
                  </div>
                  <button
                    onClick={toggleScreenShare}
                    className="bg-[#DC2626] hover:bg-[#B91C1C] text-white px-3 py-1.5 text-[11px] font-bold cursor-pointer transition whitespace-nowrap"
                  >
                    Stop Share
                  </button>
                </div>
              )}

              {/* FLOATING TOP-RIGHT OVERLAY (ZOOM VIEW SWITCHER + FULLSCREEN + AUDIO FIX) */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
                {audioBlocked && (
                  <button
                    onClick={() => {
                      roomRef.current?.startAudio();
                      if (roomRef.current) syncRoomTracks(roomRef.current);
                      setAudioBlocked(false);
                    }}
                    className="bg-[#FBC11A] text-[#111215] h-8 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1.5 animate-pulse cursor-pointer shadow-lg"
                  >
                    <FiVolume2 className="w-3.5 h-3.5" /> Unmute Audio
                  </button>
                )}

                <button
                  onClick={cycleLayoutMode}
                  title="Switch View (Gallery / Speaker / Split)"
                  className="bg-black/65 hover:bg-black/80 backdrop-blur-md border border-white/10 h-8 px-2.5 rounded-lg text-[11px] font-medium text-white flex items-center gap-1.5 transition cursor-pointer"
                >
                  {layoutMode === 'horizontal_split' ? (
                    <FiColumns className="w-3.5 h-3.5" />
                  ) : layoutMode === 'vertical_split' ? (
                    <FiGrid className="w-3.5 h-3.5" />
                  ) : (
                    <FiLayers className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">{layoutLabel}</span>
                </button>

                <button
                  onClick={toggleFullscreen}
                  title="Toggle Fullscreen"
                  aria-label="Toggle Fullscreen"
                  className="bg-black/65 hover:bg-black/80 backdrop-blur-md border border-white/10 w-8 h-8 rounded-lg hidden sm:flex items-center justify-center text-white transition cursor-pointer"
                >
                  {isFullscreen ? (
                    <FiMinimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <FiMaximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* VIDEO STAGE */}
              {screenShareTrack ? (
                <div className="w-full h-full flex flex-col lg:flex-row gap-2.5 overflow-hidden">
                  <div className="flex-[3] h-full min-h-[260px] relative bg-[#090A0C] border border-white/10 rounded-xl overflow-hidden flex flex-col">
                    <div className="bg-[#18191D] px-3.5 py-2 flex items-center justify-between gap-2 border-b border-white/[0.08] shrink-0 z-10">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0] min-w-0">
                        <FiMonitor className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                        <span className="truncate">
                          {screenShareOwner === 'local'
                            ? 'You are presenting your screen'
                            : `${
                                otherPeer?.name?.split(' ')[0] || 'Participant'
                              } is presenting their screen`}
                        </span>
                      </div>
                      <button
                        onClick={() => setHideFilmstripInShare((h) => !h)}
                        className="inline-flex items-center gap-1.5 bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-white text-[11px] font-medium px-2.5 py-1 rounded-md cursor-pointer transition shrink-0"
                      >
                        {hideFilmstripInShare ? (
                          <>
                            <FiMinimize2 className="w-3 h-3" /> Show Video
                          </>
                        ) : (
                          <>
                            <FiMaximize2 className="w-3 h-3" /> Expand
                          </>
                        )}
                      </button>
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
                    <div className="flex-1 lg:max-w-[260px] flex flex-row lg:flex-col gap-2.5 h-32 lg:h-full shrink-0">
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
                <span className="text-white/20 text-[10px] font-medium tracking-wide">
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
                    className="absolute top-14 left-1/2 -translate-x-1/2 max-w-md w-[92%] bg-[#DC2626]/95 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 shadow-2xl z-30"
                  >
                    <FiShield className="w-4 h-4 shrink-0" />
                    <span>{securityBanner}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {isReconnecting && (
                <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-[#FBC11A] text-[#111215] px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg z-30">
                  <div className="w-3.5 h-3.5 border-2 border-[#111215] border-t-transparent rounded-full animate-spin" />
                  Reconnecting to network...
                </div>
              )}

              <AnimatePresence>
                {floatingReaction && (
                  <motion.div
                    initial={{ opacity: 0, y: 18, scale: 0.88 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14 }}
                    className="absolute bottom-5 left-5 bg-[#1B1D22]/95 border border-white/15 px-3.5 py-2 rounded-full flex items-center gap-2 shadow-2xl z-30"
                  >
                    <span className="text-xl">{floatingReaction.emoji}</span>
                    <span className="text-xs font-semibold text-white">
                      {floatingReaction.sender}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ZOOM-STYLE DOCKED RIGHT CHAT PANEL */}
            <AnimatePresence>
              {chatOpen && (
                <motion.aside
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="fixed inset-0 lg:static lg:w-[340px] bg-[#16171B] border-l border-white/[0.08] flex flex-col z-40 shadow-2xl overflow-hidden shrink-0"
                >
                  <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Meeting Chat
                      </h3>
                      <p className="text-[11px] text-[#9CA3AF]">
                        Synced live with YBC mobile app
                      </p>
                    </div>
                    <button
                      onClick={() => setChatOpen(false)}
                      aria-label="Close Chat"
                      className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer text-[#9CA3AF] hover:text-white transition"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="px-3 py-2 border-b border-white/[0.06] flex gap-1.5 overflow-x-auto hide-scrollbar shrink-0">
                    {QUICK_CHAT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSendChat(chip)}
                        className="bg-white/[0.06] hover:bg-white/[0.12] text-[#E2E8F0] border border-white/[0.08] px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap cursor-pointer transition"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-[#9CA3AF] text-xs px-4">
                        <FiMessageSquare className="w-7 h-7 mb-2 opacity-40" />
                        <p>
                          Messages sent here are visible only during this 1:1
                          session.
                        </p>
                      </div>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs ${
                            m.isLocal
                              ? 'ml-auto bg-[#0E72ED] text-white rounded-br-sm'
                              : 'mr-auto bg-[#23252C] text-[#F1F5F9] border border-white/[0.06] rounded-bl-sm'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between gap-3 mb-0.5 text-[10px] ${
                              m.isLocal ? 'text-blue-100' : 'text-[#9CA3AF]'
                            }`}
                          >
                            <span className="font-semibold">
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

                  <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/[0.08] bg-[#16171B]">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendChat();
                      }}
                      className="flex items-center gap-2 bg-[#23252C] border border-white/10 rounded-xl pl-3.5 pr-1.5 py-1.5 focus-within:border-[#0E72ED] transition"
                    >
                      <input
                        type="text"
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
                        placeholder="Type message here..."
                        className="flex-1 bg-transparent text-white placeholder-[#9CA3AF] text-xs py-1 focus:outline-none min-w-0"
                      />
                      <button
                        type="submit"
                        disabled={!draftMessage.trim()}
                        aria-label="Send Message"
                        className="w-8 h-8 rounded-lg bg-[#0E72ED] hover:bg-[#0B5EC7] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition"
                      >
                        <FiSend className="w-3.5 h-3.5" />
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
          <div className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <FiAlertTriangle className="w-10 h-10 text-[#FBC11A] mx-auto" />
            <h2 className="text-lg font-bold text-white">
              Connected on Another Device
            </h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Your account joined this session from another tab or mobile
              device. Only one active connection is allowed per participant.
            </p>
            <button
              onClick={startCall}
              className="w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs cursor-pointer transition"
            >
              Switch Meeting to This Screen
            </button>
          </div>
        )}

        {/* STATE F: CAPACITY / QUOTA FALLBACK */}
        {status === 'quota_exhausted' && (
          <div className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <FiShield className="w-10 h-10 text-[#3B82F6] mx-auto" />
            <h2 className="text-lg font-bold text-white">
              High Video Traffic — Booking Protected
            </h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Video capacity is temporarily busy. No-show penalties are
              automatically paused so neither participant loses money or
              ratings.
            </p>
            <button
              onClick={verifyTicketAndFetchSession}
              className="w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <FiRefreshCw className="w-3.5 h-3.5" /> Retry Connection
            </button>
          </div>
        )}

        {/* STATE G: MANUALLY LEFT WHILE SESSION WINDOW IS STILL ACTIVE */}
        {status === 'ended' && (
          <div className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <FiCheckCircle className="w-10 h-10 text-[#22C55E] mx-auto" />
            <h2 className="text-lg font-bold text-white">
              You Left the Meeting
            </h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Your accumulated talk time ({formatMMSS(togetherSeconds)}) is
              saved. You can rejoin while the session window (+10m grace) is
              still active.
            </p>
            <div className="space-y-2 pt-1">
              <button
                onClick={verifyTicketAndFetchSession}
                className="w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs cursor-pointer transition"
              >
                Rejoin Meeting
              </button>
              <a
                href="/bookings"
                className="block w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-white font-semibold text-xs transition"
              >
                Go to My Bookings
              </a>
            </div>
          </div>
        )}

        {/* STATE G2: SESSION CONCLUDED (+10M GRACE ENDED — MATCHES MOBILE APP) */}
        {status === 'completed' && (
          <div className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-white/10 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center mx-auto">
              <FiCheckCircle className="w-8 h-8 text-[#22C55E]" />
            </div>
            <h2 className="text-lg font-bold text-white">Session Concluded</h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Your {durationMins}-minute 1:1 session
              {sessionData?.topic ? ` on "${sessionData.topic}"` : ''} has
              ended. Total talk time saved: {formatMMSS(togetherSeconds)}.
            </p>
            <div className="space-y-2 pt-1">
              <a
                href="/bookings"
                className="block w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs transition"
              >
                {myRole === 'student'
                  ? 'Rate Session in My Bookings'
                  : 'View My Bookings'}
              </a>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-2.5 rounded-xl bg-[#FBC11A] hover:bg-[#eab308] text-[#111215] font-bold text-xs transition"
              >
                Download YBC App for Better Experience
              </a>
            </div>
          </div>
        )}

        {/* STATE H: ERROR */}
        {status === 'error' && (
          <div className="m-auto max-w-md w-[92%] bg-[#1A1C21] border border-[#EF4444]/35 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <FiAlertTriangle className="w-10 h-10 text-[#EF4444] mx-auto" />
            <h2 className="text-lg font-bold text-white">
              Unable to Join Meeting
            </h2>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              {errorMessage}
            </p>
            <button
              onClick={verifyTicketAndFetchSession}
              className="w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs cursor-pointer transition"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      {/* ====================================================================
          ZOOM-STYLE DOCKED BOTTOM CONTROL BAR (ICON + LABEL, CLEAN & FLAT)
      ==================================================================== */}
      {status === 'in_call' && (
        <footer className="relative bg-[#16171B] border-t border-white/[0.08] px-3 sm:px-5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2 shrink-0 z-30">
          {/* LEFT: AUDIO & VIDEO CONTROLS */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              onClick={toggleMic}
              title={isMicEnabled ? 'Mute' : 'Unmute'}
              className={`min-w-[54px] sm:min-w-[68px] py-1.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                isMicEnabled
                  ? 'text-[#E2E8F0] hover:bg-white/[0.08]'
                  : 'text-[#EF4444] bg-[#EF4444]/10 hover:bg-[#EF4444]/20'
              }`}
            >
              {isMicEnabled ? (
                <FiMic className="w-[18px] h-[18px]" />
              ) : (
                <FiMicOff className="w-[18px] h-[18px]" />
              )}
              <span className="text-[10px] font-medium leading-none">
                {isMicEnabled ? 'Mute' : 'Unmute'}
              </span>
            </button>

            <button
              onClick={toggleCam}
              title={isCamEnabled ? 'Stop Video' : 'Start Video'}
              className={`min-w-[54px] sm:min-w-[68px] py-1.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                isCamEnabled
                  ? 'text-[#E2E8F0] hover:bg-white/[0.08]'
                  : 'text-[#EF4444] bg-[#EF4444]/10 hover:bg-[#EF4444]/20'
              }`}
            >
              {isCamEnabled ? (
                <FiVideo className="w-[18px] h-[18px]" />
              ) : (
                <FiVideoOff className="w-[18px] h-[18px]" />
              )}
              <span className="text-[10px] font-medium leading-none">
                {isCamEnabled ? 'Stop Video' : 'Start Video'}
              </span>
            </button>

            <button
              onClick={flipOrSwitchCamera}
              title="Switch Camera"
              className="hidden md:flex min-w-[60px] py-1.5 px-2 rounded-lg flex-col items-center justify-center gap-1 text-[#E2E8F0] hover:bg-white/[0.08] transition cursor-pointer"
            >
              <FiRefreshCcw className="w-[17px] h-[17px]" />
              <span className="text-[10px] font-medium leading-none">Flip</span>
            </button>
          </div>

          {/* CENTER: SECURITY, SHARE SCREEN, CHAT, REACTIONS, SETTINGS */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setInfoOpen(true)}
              title="Session Info & 50% Rule"
              className="hidden sm:flex min-w-[64px] py-1.5 px-2 rounded-lg flex-col items-center justify-center gap-1 text-[#E2E8F0] hover:bg-white/[0.08] transition cursor-pointer"
            >
              <FiShield className="w-[18px] h-[18px] text-[#22C55E]" />
              <span className="text-[10px] font-medium leading-none">
                Security
              </span>
            </button>

            <button
              onClick={toggleScreenShare}
              disabled={isTogglingScreenShare}
              title={isScreenSharing ? 'Stop Share' : 'Share Screen'}
              className={`min-w-[56px] sm:min-w-[78px] py-1.5 px-2.5 rounded-lg flex flex-col items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50 ${
                isScreenSharing
                  ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/40'
                  : 'text-[#22C55E] hover:bg-white/[0.08]'
              }`}
            >
              <FiMonitor className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                {isTogglingScreenShare
                  ? 'Starting...'
                  : isScreenSharing
                  ? 'Stop Share'
                  : 'Share Screen'}
              </span>
            </button>

            <button
              onClick={() => setChatOpen(!chatOpen)}
              title="Chat"
              className={`relative min-w-[52px] sm:min-w-[64px] py-1.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                chatOpen
                  ? 'bg-[#0E72ED]/20 text-[#60A5FA]'
                  : 'text-[#E2E8F0] hover:bg-white/[0.08]'
              }`}
            >
              <FiMessageSquare className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium leading-none">Chat</span>
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* REACTIONS POPOVER BUTTON (ZOOM STYLE) */}
            <div className="relative">
              <button
                onClick={() => setReactionsOpen((v) => !v)}
                title="Reactions & Raise Hand"
                className={`min-w-[54px] sm:min-w-[68px] py-1.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  reactionsOpen || handRaised
                    ? 'bg-[#FBC11A]/15 text-[#FBC11A]'
                    : 'text-[#E2E8F0] hover:bg-white/[0.08]'
                }`}
              >
                <FiSmile className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-none">
                  Reactions
                </span>
              </button>

              <AnimatePresence>
                {reactionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-[#22242A] border border-white/15 rounded-xl p-2.5 shadow-2xl z-40 w-56 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-1">
                      {REACTION_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleSendReaction(emoji)}
                          className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-lg transition cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={handleToggleHandRaise}
                      className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        handRaised
                          ? 'bg-[#FBC11A] text-[#111215]'
                          : 'bg-white/[0.07] hover:bg-white/[0.12] text-white'
                      }`}
                    >
                      <span>✋</span>
                      <span>{handRaised ? 'Lower Hand' : 'Raise Hand'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => {
                loadMediaDevices();
                setDeviceModalOpen(true);
              }}
              title="Audio & Video Settings"
              className="hidden md:flex min-w-[64px] py-1.5 px-2 rounded-lg flex-col items-center justify-center gap-1 text-[#E2E8F0] hover:bg-white/[0.08] transition cursor-pointer"
            >
              <FiSettings className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium leading-none">
                Settings
              </span>
            </button>
          </div>

          {/* RIGHT: ZOOM RED LEAVE BUTTON */}
          <div className="flex items-center">
            <button
              onClick={() => setLeaveConfirmOpen(true)}
              title="Leave Meeting"
              className="h-9 px-4 sm:px-5 rounded-lg bg-[#E02828] hover:bg-[#C61F1F] text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <FiPhoneOff className="w-3.5 h-3.5 sm:hidden" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </footer>
      )}

      {/* TAB-HIDDEN PRIVACY CURTAIN (AUTO-PAUSED WHILE SCREEN SHARING) */}
      {isTabHiddenCurtain && status === 'in_call' && (
        <div className="fixed inset-0 bg-[#111215] z-[999] flex flex-col items-center justify-center text-center px-6">
          <YbcBridgeWaveLogo width={84} cutoutColor="#111215" />
          <div className="w-14 h-14 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/40 flex items-center justify-center mt-5 mb-3">
            <FiShield className="w-7 h-7 text-[#22C55E]" />
          </div>
          <h3 className="text-base font-bold text-white">
            1:1 Session Protected
          </h3>
          <p className="text-xs text-[#9CA3AF] max-w-xs mt-1.5 leading-relaxed">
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
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-lg w-full bg-[#1A1C21] border border-white/10 rounded-2xl p-5 md:p-6 space-y-3.5 shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h3 className="text-base font-bold text-white">
                  Meeting Info &amp; Security
                </h3>
                <button
                  onClick={() => setInfoOpen(false)}
                  aria-label="Close Session Info"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer text-[#9CA3AF] hover:text-white"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`rounded-xl p-4 border space-y-1 ${
                  isScreenSharing
                    ? 'bg-[#FBC11A]/10 border-[#FBC11A]/35'
                    : 'bg-[#22C55E]/10 border-[#22C55E]/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isScreenSharing ? (
                    <FiMonitor className="w-4 h-4 text-[#FBC11A]" />
                  ) : (
                    <FiShield className="w-4 h-4 text-[#22C55E]" />
                  )}
                  <p
                    className={`text-xs font-bold ${
                      isScreenSharing ? 'text-[#FBC11A]' : 'text-[#22C55E]'
                    }`}
                  >
                    {isScreenSharing
                      ? 'Screen Share Active (Switch Tabs Freely)'
                      : '1:1 Privacy Shield Active'}
                  </p>
                </div>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {isScreenSharing
                    ? 'You can switch tabs or windows freely while presenting. Privacy protection resumes when you stop sharing.'
                    : 'Private 1:1 session with moving session watermark, single-device lock, and capture deterrence.'}
                </p>
              </div>

              <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 space-y-1">
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                  SESSION TOPIC
                </p>
                <p className="text-sm font-bold text-white">
                  {sessionData?.topic}
                </p>
                <p className="text-xs text-[#9CA3AF]">
                  Booked Package: {durationMins} Minutes • ₹
                  {sessionData?.amount} • +10m Rejoin Grace
                </p>
              </div>

              <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 space-y-1">
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                  1. SIMULTANEOUS TALK TIME (50% COMPLETION RULE)
                </p>
                <p
                  className={`text-base font-bold ${
                    togetherSeconds >= requiredTalkSec
                      ? 'text-[#22C55E]'
                      : 'text-[#60A5FA]'
                  }`}
                >
                  {formatMMSS(togetherSeconds)} / {formatMMSS(requiredTalkSec)}{' '}
                  required
                </p>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {togetherSeconds >= requiredTalkSec
                    ? '50% talk-time threshold reached. Session is verified as completed.'
                    : 'Saved across reconnects. Both Mentor and Learner must talk together for at least 50% of the booked duration.'}
                </p>
              </div>

              <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 space-y-1">
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                  2. MENTOR WAIT PROTECTION (50% SOLO WAIT RULE)
                </p>
                <p
                  className={`text-base font-bold ${
                    expertWaitSeconds >= requiredWaitSec
                      ? 'text-[#22C55E]'
                      : 'text-[#FBC11A]'
                  }`}
                >
                  {formatMMSS(expertWaitSeconds)} /{' '}
                  {formatMMSS(requiredWaitSec)} waited
                </p>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {expertWaitSeconds >= requiredWaitSec
                    ? 'Mentor wait requirement met. Payout is protected even if the learner never joins.'
                    : `If the learner does not show up, the mentor must join on time and stay for at least ${formatMMSS(
                        requiredWaitSec
                      )} (50%) to claim a learner no-show payout.`}
                </p>
              </div>

              <div className="bg-[#121317] border border-white/[0.08] rounded-xl p-4 space-y-2">
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                  VIEW LAYOUT
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'horizontal_split', label: 'Gallery' },
                      { id: 'pip', label: 'Speaker PiP' },
                      { id: 'vertical_split', label: 'Vertical Split' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setLayoutMode(opt.id);
                        setInfoOpen(false);
                      }}
                      className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        layoutMode === opt.id
                          ? 'bg-[#0E72ED] text-white border-[#0E72ED]'
                          : 'bg-[#1A1C21] text-[#E2E8F0] border-white/10 hover:bg-white/[0.08]'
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
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-md w-full bg-[#1A1C21] border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h3 className="text-base font-bold text-white">
                  Audio &amp; Video Settings
                </h3>
                <button
                  onClick={() => setDeviceModalOpen(false)}
                  aria-label="Close Settings"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer text-[#9CA3AF] hover:text-white"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#9CA3AF] font-semibold mb-1.5">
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
                    className="w-full bg-[#121317] border border-white/10 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-[#0E72ED]"
                  >
                    {videoDevices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#9CA3AF] font-semibold mb-1.5">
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
                    className="w-full bg-[#121317] border border-white/10 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-[#0E72ED]"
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
                className="w-full py-2.5 rounded-xl bg-[#0E72ED] hover:bg-[#0B5EC7] text-white font-semibold text-xs cursor-pointer transition"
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
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-sm w-full bg-[#1A1C21] border border-white/10 rounded-2xl p-6 space-y-4 text-center shadow-2xl"
            >
              <h3 className="text-base font-bold text-white">Leave Meeting?</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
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
                  className="flex-1 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-white font-semibold text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLeaveCall}
                  className="flex-1 py-2.5 rounded-xl bg-[#E02828] hover:bg-[#C61F1F] text-white font-semibold text-xs cursor-pointer transition"
                >
                  Leave Meeting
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
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen bg-[#111215] text-white flex flex-col items-center justify-center gap-4 font-semibold text-sm">
          <YbcBridgeWaveLogo width={88} cutoutColor="#111215" />
          <BouncingDotsLoader size={8} />
          <span className="text-xs text-[#9CA3AF]">
            Loading YBC Video Studio...
          </span>
        </div>
      }
    >
      <MeetRoomContent />
    </Suspense>
  );
}
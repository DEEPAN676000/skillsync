import React, { useEffect, useRef, useState } from 'react';
import { X, Video, Users, Mic, Clock, ShieldCheck, Palette } from 'lucide-react';
import { LiveClass } from '../../types/index.js';
import { useAuth } from '../../context/AuthContext.js';

interface JitsiMeetingModalProps {
  liveClass: LiveClass | null;
  isOpen: boolean;
  onClose: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export const JitsiMeetingModal: React.FC<JitsiMeetingModalProps> = ({
  liveClass,
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);
  const [loadingJitsi, setLoadingJitsi] = useState(true);

  useEffect(() => {
    if (!isOpen || !liveClass || !jitsiContainerRef.current) return;

    setLoadingJitsi(true);

    const initJitsi = () => {
      try {
        if (window.JitsiMeetExternalAPI && jitsiContainerRef.current) {
          if (jitsiApiRef.current) {
            jitsiApiRef.current.dispose();
          }

          const domain = 'meet.jit.si';
          const options = {
            roomName: liveClass.meetingRoomId,
            parentNode: jitsiContainerRef.current,
            width: '100%',
            height: '100%',
            userInfo: {
              displayName: user?.name || 'SkillSync Apprentice',
              email: user?.email,
            },
            configOverwrite: {
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              prejoinPageEnabled: false,
              disableDeepLinking: true,
            },
            interfaceConfigOverwrite: {
              TOOLBAR_BUTTONS: [
                'microphone',
                'camera',
                'closedcaptions',
                'desktop',
                'fullscreen',
                'fodeviceselection',
                'hangup',
                'chat',
                'recording',
                'livestreaming',
                'etherpad',
                'sharedvideo',
                'settings',
                'raisehand',
                'videoquality',
                'filmstrip',
                'tileview',
              ],
            },
          };

          jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
          setLoadingJitsi(false);
        } else {
          setTimeout(initJitsi, 300);
        }
      } catch (err) {
        console.error('Failed to init Jitsi:', err);
        setLoadingJitsi(false);
      }
    };

    initJitsi();

    return () => {
      if (jitsiApiRef.current) {
        try {
          jitsiApiRef.current.dispose();
        } catch (e) {
          // ignore
        }
        jitsiApiRef.current = null;
      }
    };
  }, [isOpen, liveClass, user]);

  if (!isOpen || !liveClass) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-charcoal text-gallery-canvas">
      {/* Conference Room Top Bar */}
      <header className="h-16 px-6 bg-gallery-canvas border-b-2 border-charcoal flex items-center justify-between shrink-0 text-charcoal shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-forest text-acid border-2 border-charcoal flex items-center justify-center font-bold shadow-brutal-sm">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-extrabold text-sm sm:text-base text-charcoal truncate max-w-md">
                {liveClass.title}
              </h3>
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-black text-charcoal bg-acid px-2.5 py-0.5 rounded-full border border-charcoal shadow-brutal-sm">
                <span className="w-2 h-2 rounded-full bg-tangerine animate-pulse"></span> LIVE ATELIER
              </span>
            </div>
            <p className="font-mono text-xs text-charcoal/70">
              Master: {liveClass.teacher?.name} • Room ID: {liveClass.meetingRoomId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-charcoal hover:bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm transition"
          >
            Leave Atelier Room
          </button>
        </div>
      </header>

      {/* Conference Frame Container */}
      <div className="flex-1 relative bg-charcoal flex items-center justify-center">
        {loadingJitsi && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gallery z-10 gap-3 text-charcoal">
            <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
            <p className="font-mono text-xs uppercase tracking-widest text-charcoal/70">
              Mounting Live Atelier Conference Feed...
            </p>
          </div>
        )}
        <div ref={jitsiContainerRef} className="w-full h-full" />
      </div>
    </div>
  );
};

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
    <div className="fixed inset-0 z-50 flex flex-col bg-[#111111] text-[#FFFFFF]">
      {/* Conference Room Top Bar */}
      <header className="h-16 px-6 bg-[#FFFFFF] border-b border-[#111111] flex items-center justify-between shrink-0 text-[#111111]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-none bg-[#111111] text-[#D7FF38] border border-[#111111] flex items-center justify-center font-bold">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-anton uppercase text-base sm:text-lg text-[#111111] truncate max-w-md">
                {liveClass.title}
              </h3>
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#111111] bg-[#D7FF38] px-2.5 py-0.5 rounded-none border border-[#111111]">
                <span className="w-2 h-2 bg-[#8655FF] animate-pulse"></span> LIVE ONLINE
              </span>
            </div>
            <p className="font-mono text-xs text-[#666666]">
              Teacher: {liveClass.teacher?.name} • Room ID: {liveClass.meetingRoomId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 min-h-[42px] rounded-none bg-[#111111] hover:bg-[#8655FF] text-[#FFFFFF] font-mono font-bold text-xs uppercase border border-[#111111] transition"
          >
            Leave Live Room
          </button>
        </div>
      </header>

      {/* Conference Frame Container */}
      <div className="flex-1 relative bg-[#111111] flex items-center justify-center">
        {loadingJitsi && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFFFFF] z-10 gap-3 text-[#111111]">
            <div className="w-12 h-12 border-2 border-[#111111] border-t-[#8655FF] rounded-none animate-spin"></div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#666666]">
              Connecting Online Conference Room...
            </p>
          </div>
        )}
        <div ref={jitsiContainerRef} className="w-full h-full" />
      </div>
    </div>
  );
};

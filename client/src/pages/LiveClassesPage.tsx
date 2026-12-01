import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Radio,
  Video,
  Calendar,
  Clock,
  Users,
  Plus,
  UserPlus,
  UserCheck,
  ShieldCheck,
  Send,
  Mic,
  MicOff,
  Camera,
  CameraOff,
} from 'lucide-react';
import storageService from '../services/storageService.js';
import { ALL_SKILLS_LIST } from '../mockData/index.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { LiveSessionItem } from '../types/index.js';
import { formatDateIST, formatTimeIST } from '../utils/formatters.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { EmptyState } from '../components/common/EmptyState.js';
import { Modal } from '../components/common/Modal.js';
import { FormField } from '../components/common/FormField.js';

export const LiveClassesPage: React.FC = () => {
  const { user, activeRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState<LiveSessionItem[]>([]);
  const [skillFilter, setSkillFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Teacher Create / Start Live Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [skill, setSkill] = useState(user?.teacherProfile?.skills?.[0] || 'Music');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [scheduledTime, setScheduledTime] = useState('18:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [startNow, setStartNow] = useState(false);

  // Simulated Live Room State
  const [activeRoom, setActiveRoom] = useState<LiveSessionItem | null>(null);
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string }>>([
    { sender: 'Studio Host', text: 'Welcome to the live session! Ask questions in chat anytime.' },
  ]);

  const loadSessions = () => {
    setSessions(storageService.getLiveSessions());
    setLoading(false);
  };

  useEffect(() => {
    loadSessions();
    const onUpdate = () => loadSessions();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, []);

  const isTeacherMode = Boolean(user && activeRole === 'teacher');

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !description.trim()) {
      showToast('Enter title and description', 'error');
      return;
    }

    const scheduledIso = new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString();
    const created = storageService.createLiveSession({
      teacherId: user.id,
      title,
      skill,
      description,
      scheduledAt: scheduledIso,
      durationMinutes,
      startNow,
    });

    setShowCreateModal(false);
    setTitle('');
    setDescription('');
    setStartNow(false);
    showToast(startNow ? 'Live session started!' : 'Live session scheduled!', 'success');
    loadSessions();
    if (startNow) {
      setActiveRoom(created);
    }
  };

  const handleJoinSession = (sess: LiveSessionItem) => {
    if (!user) {
      showToast('Please log in to join live sessions', 'info');
      navigate('/login');
      return;
    }
    storageService.joinLiveSession(sess.id);
    setActiveRoom(sess);
    loadSessions();
  };

  const handleFollow = (teacherId: string) => {
    if (!user) {
      showToast('Please log in to follow teachers', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = storageService.toggleFollowTeacher(teacherId, user.id);
      showToast(res.following ? 'Following teacher' : 'Unfollowed teacher', 'success');
      loadSessions();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { sender: user?.fullName?.split(' ')[0] || 'Guest', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  const visibleSessions = sessions.filter((s) => {
    if (s.status === 'Ended') return false;
    if (skillFilter !== 'ALL' && s.skill.toLowerCase() !== skillFilter.toLowerCase()) return false;
    return true;
  });

  const skillOptions = Array.from(new Set(sessions.map((s) => s.skill)));

  return (
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-burgundy text-softwhite border-2 border-ink rounded-full font-mono text-xs font-bold uppercase shadow-brutal-sm mb-2">
              <Radio className="w-3.5 h-3.5 text-mustard animate-pulse" />
              Live Workshops & Q&A
            </div>
            <h1 className="font-bungee text-3xl sm:text-5xl text-ink tracking-tight">
              LIVE SESSIONS
            </h1>
            <p className="font-sans text-sm text-ink-muted mt-1">
              {isTeacherMode
                ? 'Start an instant live class or schedule upcoming group sessions for learners.'
                : 'Join live sessions, learn directly with teachers, and ask questions in real time.'}
            </p>
          </div>

          {isTeacherMode && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setStartNow(true);
                  setShowCreateModal(true);
                }}
                icon={<Radio className="w-4 h-4" />}
              >
                Start Live Session
              </Button>
              <Button
                type="button"
                variant="teacher"
                onClick={() => {
                  setStartNow(false);
                  setShowCreateModal(true);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                Schedule Session
              </Button>
            </div>
          )}
        </div>

        {/* Skill Filter Bar */}
        <div className="bg-softwhite border-2 border-ink rounded-2xl p-3 flex items-center gap-2 overflow-x-auto shadow-brutal-sm">
          <button
            type="button"
            onClick={() => setSkillFilter('ALL')}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl font-mono text-xs font-bold uppercase border-2 shrink-0 ${
              skillFilter === 'ALL'
                ? 'bg-burgundy text-softwhite border-ink'
                : 'bg-cream text-ink border-ink/30'
            }`}
          >
            All Skills
          </button>
          {skillOptions.map((sk) => (
            <button
              key={sk}
              type="button"
              onClick={() => setSkillFilter(sk)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl font-mono text-xs font-bold uppercase border-2 shrink-0 ${
                skillFilter === sk
                  ? 'bg-terracotta text-softwhite border-ink'
                  : 'bg-cream text-ink border-ink/30'
              }`}
            >
              {sk}
            </button>
          ))}
        </div>

        {/* Live & Scheduled Grid */}
        {loading ? (
          <div className="min-h-[300px] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-ink border-t-mustard rounded-full animate-spin" />
          </div>
        ) : visibleSessions.length === 0 ? (
          <EmptyState
            icon={<Radio className="w-6 h-6 text-terracotta" />}
            title="No live sessions right now"
            description={
              isTeacherMode
                ? 'Start or schedule a live session for learners.'
                : 'Check back soon or explore Teacher Reels.'
            }
            actionLabel={isTeacherMode ? 'Schedule Session' : 'Explore Reels'}
            actionVariant={isTeacherMode ? 'teacher' : 'learner'}
            onAction={() => (isTeacherMode ? setShowCreateModal(true) : navigate('/showcase'))}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleSessions.map((sess) => {
              const isOwn = user?.id === sess.teacherId;
              const isFollowing = user ? storageService.isFollowingTeacher(user.id, sess.teacherId) : false;

              return (
                <Card
                  key={sess.id}
                  accent={sess.status === 'Live Now' ? 'burgundy' : 'teacher'}
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 bg-mustard border border-ink rounded-full font-mono text-[10px] font-bold uppercase">
                        {sess.skill}
                      </span>
                      <StatusPill status={sess.status} />
                    </div>

                    <h2 className="font-display text-lg text-ink leading-snug">{sess.title}</h2>
                    <p className="font-sans text-xs text-ink-muted line-clamp-2">{sess.description}</p>

                    <div className="p-3 bg-cream border border-ink/25 rounded-xl space-y-1.5 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-burgundy shrink-0" />
                        <span>{formatDateIST(sess.scheduledAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-burgundy shrink-0" />
                        <span>
                          {formatTimeIST(sess.scheduledAt)} • {sess.durationMinutes} min
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-burgundy shrink-0" />
                        <span>{sess.participantsCount} attending</span>
                      </div>
                    </div>

                    {/* Teacher Info */}
                    <div className="flex items-center justify-between pt-2 border-t border-ink/10">
                      <Link
                        to={`/teachers/${sess.teacherId}`}
                        className="flex items-center gap-2.5 min-w-0 group"
                      >
                        <img
                          src={sess.teacherAvatar}
                          alt={sess.teacherName}
                          className="w-9 h-9 rounded-full border border-ink object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-sans text-xs font-bold text-ink truncate group-hover:underline">
                            {sess.teacherName}
                          </p>
                          {sess.teacherVerified && (
                            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-[#166534]">
                              <ShieldCheck className="w-3 h-3" /> Verified
                            </span>
                          )}
                        </div>
                      </Link>

                      {!isOwn && (
                        <button
                          type="button"
                          onClick={() => handleFollow(sess.teacherId)}
                          className={`px-2.5 py-1.5 rounded-lg border border-ink font-mono text-[11px] font-bold inline-flex items-center gap-1 ${
                            isFollowing ? 'bg-[#2F5D46] text-softwhite' : 'bg-cream text-ink hover:bg-sage'
                          }`}
                        >
                          {isFollowing ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-2">
                    {isOwn ? (
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            if (sess.status !== 'Live Now') {
                              storageService.updateLiveSessionStatus(sess.id, 'Live Now');
                            }
                            setActiveRoom({ ...sess, status: 'Live Now' });
                            loadSessions();
                          }}
                          icon={<Video className="w-4 h-4" />}
                        >
                          {sess.status === 'Live Now' ? 'Enter Live Room' : 'Go Live Now'}
                        </Button>
                        {sess.status === 'Live Now' && (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              storageService.updateLiveSessionStatus(sess.id, 'Ended');
                              showToast('Live session ended', 'info');
                              loadSessions();
                            }}
                          >
                            End
                          </Button>
                        )}
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant={sess.status === 'Live Now' ? 'primary' : 'learner'}
                        size="sm"
                        className="w-full"
                        onClick={() => handleJoinSession(sess)}
                        icon={<Video className="w-4 h-4" />}
                      >
                        {sess.status === 'Live Now' ? 'Join Live Session' : 'Enter Session Preview'}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Schedule Live Session Modal (Teacher Only) */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title={startNow ? 'Start Live Session (Simulated)' : 'Schedule Live Session'}
        maxWidth="md"
      >
        <form onSubmit={handleCreateSession} className="space-y-4">
          <FormField label="Session Title" htmlFor="ls-title" required>
            <input
              id="ls-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Beginner Violin Bowing Q&A"
              className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
            />
          </FormField>

          <FormField label="Skill" htmlFor="ls-skill" required>
            <select
              id="ls-skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
            >
              {Array.from(new Set([...(user?.teacherProfile?.skills || []), ...ALL_SKILLS_LIST])).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Short Description" htmlFor="ls-desc" required>
            <textarea
              id="ls-desc"
              rows={2}
              maxLength={250}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will learners practice or learn in this live session?"
              className="w-full p-3 bg-cream border-2 border-ink rounded-xl text-sm"
            />
          </FormField>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={startNow}
              onChange={(e) => setStartNow(e.target.checked)}
              className="w-4 h-4 accent-[#702F40]"
            />
            <span className="font-mono text-xs font-bold text-ink">Start live immediately (mock)</span>
          </label>

          {!startNow && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <FormField label="Date" htmlFor="ls-date">
                <input
                  id="ls-date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
                />
              </FormField>
              <FormField label="Time (IST)" htmlFor="ls-time">
                <input
                  id="ls-time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
                />
              </FormField>
              <FormField label="Duration" htmlFor="ls-dur">
                <select
                  id="ls-dur"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
                >
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </FormField>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teacher" size="sm">
              {startNow ? 'Start Live Now' : 'Schedule Session'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Simulated Live Classroom Modal */}
      <Modal
        isOpen={Boolean(activeRoom)}
        onClose={() => setActiveRoom(null)}
        title={`Live Room: ${activeRoom?.title || ''} (Simulated)`}
        maxWidth="4xl"
      >
        {activeRoom && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-3">
              <div className="relative aspect-video bg-ink rounded-2xl border-2 border-ink overflow-hidden flex flex-col items-center justify-center text-softwhite p-6 text-center">
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-red-600 text-white rounded-full font-mono text-[10px] font-bold uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  DEMO LIVE STREAM
                </span>
                <img
                  src={activeRoom.teacherAvatar}
                  alt={activeRoom.teacherName}
                  className="w-20 h-20 rounded-full border-2 border-mustard object-cover mb-3"
                />
                <p className="font-bungee text-xl text-mustard">{activeRoom.teacherName}</p>
                <p className="font-sans text-xs text-softwhite/80 max-w-md mt-1">{activeRoom.description}</p>
                <p className="font-mono text-[11px] text-sage mt-3">
                  Simulated live interface — no external video server connected.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setMicOn((m) => !m)}
                    icon={micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  >
                    {micOn ? 'Mic On' : 'Mic Muted'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setCamOn((c) => !c)}
                    icon={camOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
                  >
                    {camOn ? 'Camera On' : 'Camera Off'}
                  </Button>
                </div>
                <Button type="button" variant="danger" size="sm" onClick={() => setActiveRoom(null)}>
                  Leave Session
                </Button>
              </div>
            </div>

            {/* Simulated Live Chat */}
            <div className="bg-cream border-2 border-ink rounded-2xl p-3 flex flex-col justify-between h-80 lg:h-auto">
              <div className="font-mono text-xs font-bold uppercase border-b border-ink/15 pb-2">
                Live Chat ({activeRoom.participantsCount} in room)
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 py-3">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className="bg-softwhite p-2 rounded-lg border border-ink/20 text-xs">
                    <strong className="text-burgundy">{msg.sender}: </strong>
                    <span>{msg.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-ink/15">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Say hello..."
                  className="flex-1 px-2.5 py-1.5 bg-softwhite border border-ink rounded-lg text-xs"
                />
                <Button type="submit" variant="primary" size="sm" icon={<Send className="w-3.5 h-3.5" />}>
                  Send
                </Button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

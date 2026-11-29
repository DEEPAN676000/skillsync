import React from 'react';
import { Heart, Bookmark, Eye, Play, Sparkles, BookOpen, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { VideoShowcase } from '../../types/index.js';

interface VideoCardProps {
  video: VideoShowcase;
  onPlay: (video: VideoShowcase) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onReport: (id: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onPlay,
  onToggleLike,
  onToggleSave,
  onReport,
}) => {
  return (
    <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:-translate-y-1 transition duration-300 flex flex-col overflow-hidden group relative">
      {/* Thumbnail with Play Trigger */}
      <div
        className="relative aspect-[9/13] sm:aspect-[9/14] bg-charcoal overflow-hidden cursor-pointer"
        onClick={() => onPlay(video)}
      >
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90 group-hover:opacity-100"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-charcoal/40 pointer-events-none" />

        {/* Category Pill */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="px-2.5 py-0.5 rounded-full bg-acid text-charcoal border border-charcoal font-mono text-[10px] font-black uppercase tracking-wider shadow-brutal-sm">
            {video.category?.name || 'STREET DROP'}
          </span>
        </div>

        {/* Report Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onReport(video._id);
          }}
          className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-lg bg-charcoal/80 text-white/80 hover:text-rose hover:bg-charcoal border border-white/20 transition"
          title="Report Reel"
        >
          <Flag className="w-3.5 h-3.5" />
        </button>

        {/* Center Play Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-acid text-charcoal border-2 border-charcoal flex items-center justify-center shadow-brutal pl-1 group-hover:scale-110 group-hover:bg-forest group-hover:text-acid transition duration-300">
            <Play className="w-6 h-6 fill-current" />
          </div>
        </div>

        {/* Bottom Details Overlay */}
        <div className="absolute bottom-3 left-3 right-3 z-10 text-gallery-canvas">
          <div className="flex items-center gap-2 mb-1.5">
            <img
              src={
                video.teacher?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
              }
              alt={video.teacher?.name}
              className="w-6 h-6 rounded-md object-cover border border-white/60"
            />
            <span className="font-mono text-xs font-bold text-white truncate">
              {video.teacher?.name}
            </span>
          </div>

          <h3 className="font-display font-bold text-sm text-white line-clamp-2 leading-snug drop-shadow">
            {video.title}
          </h3>

          <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-gallery-mat/80">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-acid" /> {video.views} views
            </span>
            <span className="font-bold">{video.durationSeconds}s</span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-3 bg-gallery-canvas flex items-center justify-between border-t-2 border-charcoal">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggleLike(video._id)}
            className={`flex items-center gap-1 font-mono text-xs font-bold transition ${
              video.isLiked ? 'text-tangerine' : 'text-charcoal hover:text-tangerine'
            }`}
          >
            <Heart className={`w-4 h-4 ${video.isLiked ? 'fill-tangerine text-tangerine' : ''}`} />
            <span>{video.likesCount || 0}</span>
          </button>

          <button
            onClick={() => onToggleSave(video._id)}
            className={`text-charcoal hover:text-forest transition ${
              video.isSaved ? 'text-forest' : ''
            }`}
            title="Save reel"
          >
            <Bookmark className={`w-4 h-4 ${video.isSaved ? 'fill-forest text-forest' : ''}`} />
          </button>
        </div>

        {video.relatedCourse && (
          <Link
            to={`/courses/${(video.relatedCourse as any).slug || (video.relatedCourse as any)._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-acid text-[10px] font-mono font-bold text-charcoal border border-charcoal shadow-brutal-sm hover:translate-y-[-1px] transition"
          >
            <BookOpen className="w-3 h-3" />
            <span>Exhibition</span>
          </Link>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Trophy, Star, Zap } from 'lucide-react';
import { getXpToNextLevel } from '../../lib/gamification';

const UserStats = ({ user }) => {
  if (!user) return null;

  const xpToNext = getXpToNextLevel(user.level || 1);
  const progress = ((user.xp || 0) / xpToNext) * 100;

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl mb-8 relative overflow-hidden group">
      {/* Decorative elements */}
      <div className="absolute -right-4 -top-4 bg-white/10 w-32 h-32 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500" />
      <div className="absolute -left-4 -bottom-4 bg-indigo-400/20 w-24 h-24 rounded-full blur-xl group-hover:bg-indigo-400/30 transition-all duration-500" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/30">
              <Trophy className="w-8 h-8 text-yellow-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Level {user.level || 1}</h2>
              <p className="text-indigo-100 text-sm font-medium opacity-90">Environmental Guardian</p>
            </div>
          </div>
          <div className="bg-white/20 px-4 py-2 rounded-full backdrop-blur-md border border-white/30 flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
            <span className="font-bold">{user.totalXp || 0} Total XP</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <span className="text-sm font-semibold flex items-center">
              <Zap className="w-4 h-4 mr-1 text-yellow-300 fill-yellow-300" />
              Progress to Level { (user.level || 1) + 1 }
            </span>
            <span className="text-sm font-bold bg-white/20 px-2 py-0.5 rounded-md">
              {Math.floor(user.xp || 0)} / {xpToNext} XP
            </span>
          </div>
          <div className="h-4 bg-black/20 rounded-full overflow-hidden border border-white/10 p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-yellow-300 via-orange-400 to-yellow-300 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(253,224,71,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center hover:bg-white/20 transition-colors">
            <p className="text-xs text-indigo-100 mb-1">Daily Streak</p>
            <p className="text-xl font-bold">🔥 3 Days</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center hover:bg-white/20 transition-colors">
            <p className="text-xs text-indigo-100 mb-1">Badges</p>
            <p className="text-xl font-bold">🏅 {user.badges?.length || 0}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center hover:bg-white/20 transition-colors">
            <p className="text-xs text-indigo-100 mb-1">Rank</p>
            <p className="text-xl font-bold">🌍 #42</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserStats;

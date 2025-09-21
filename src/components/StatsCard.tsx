import { motion } from 'framer-motion';
import { CheckCircle, Circle, AlertCircle, TrendingUp, Crown, Gem, Zap } from 'lucide-react';

interface StatsCardProps {
  total: number;
  completed: number;
  pending: number;
}

export function StatsCard({ total, completed, pending }: StatsCardProps) {
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const stats = [
    {
      label: 'Total Tasks',
      value: total,
      icon: Gem,
      color: 'text-gray-300',
      bgColor: 'bg-gray-800/50',
      borderColor: 'border-gray-600/50',
      glowColor: 'hover:shadow-[0_0_30px_rgba(156,163,175,0.3)]'
    },
    {
      label: 'Completed',
      value: completed,
      icon: Crown,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-900/30',
      borderColor: 'border-emerald-500/30',
      glowColor: 'hover:shadow-[0_0_30px_rgba(52,211,153,0.4)]'
    },
    {
      label: 'Pending',
      value: pending,
      icon: Zap,
      color: 'text-amber-400',
      bgColor: 'bg-amber-900/30',
      borderColor: 'border-amber-500/30',
      glowColor: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]'
    },
  ];

  return (
    <div className="relative">
      {/* Background glow effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/10 via-transparent to-yellow-400/10 blur-sm rounded-xl"></div>
      
      <div className="relative bg-gradient-to-br from-gray-900/50 via-gray-800/30 to-gray-900/50 backdrop-blur-xl border border-gray-700/50 rounded-xl p-4">
        {/* Compact header accent */}
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ 
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 200,
                  damping: 20
                }}
                className="text-center group cursor-pointer"
              >
                <div className={`
                  relative overflow-hidden rounded-lg p-3 mb-2 border backdrop-blur-sm
                  transition-all duration-300
                  ${stat.bgColor} ${stat.borderColor}
                `}>
                  {/* Compact icon container */}
                  <div className="relative">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg mb-2 ${stat.bgColor} border ${stat.borderColor}`}>
                      <Icon className={`w-4 h-4 ${stat.color}`} />
                    </div>
                  </div>
                  
                  <div className="text-xl font-bold text-white mb-1 font-luxury">
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium">
                    {stat.label}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Compact Progress Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-semibold text-gray-300">Progress</span>
            </div>
            <span className="text-lg font-bold text-gradient-gold font-luxury">
              {completionRate}%
            </span>
          </div>
          
          {/* Compact progress bar */}
          <div className="relative">
            <div className="w-full bg-gray-800/50 rounded-full h-2 border border-gray-700/50 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 relative overflow-hidden"
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              >
                {/* Animated shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Compact Status Badge */}
        {completionRate > 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, type: "spring", stiffness: 200 }}
            className={`
              mt-3 flex items-center justify-center gap-2 rounded-lg py-2 px-3 border backdrop-blur-sm
              ${completionRate === 100 
                ? 'bg-emerald-900/30 text-emerald-300 border-emerald-500/30' 
                : 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30'
              }
            `}
          >
            {completionRate === 100 ? (
              <>
                <Crown className="w-4 h-4" />
                <span className="font-semibold text-sm">Perfect! 👑</span>
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4" />
                <span className="font-medium text-sm">
                  {completionRate >= 75 ? 'Excellent!' : 
                   completionRate >= 50 ? 'Good pace!' : 
                   completionRate >= 25 ? 'Getting started!' : 
                   'Begin journey!'}
                </span>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
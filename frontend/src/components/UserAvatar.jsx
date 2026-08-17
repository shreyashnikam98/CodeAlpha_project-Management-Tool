import React from 'react';

const sizeMap = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const getRandomGradient = (name) => {
  const gradients = [
    'from-blue-600 to-indigo-600',
    'from-emerald-600 to-teal-600',
    'from-purple-600 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-cyan-600 to-blue-600',
  ];
  let hash = 0;
  if (name) {
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
  }
  return gradients[Math.abs(hash) % gradients.length];
};

export const UserAvatar = ({ user, name, avatar, size = 'md', className = '' }) => {
  const userName = user?.name || name || 'User';
  const userAvatar = user?.avatar || avatar;
  const sizeClasses = sizeMap[size] || sizeMap.md;
  const gradient = getRandomGradient(userName);

  if (userAvatar && !userAvatar.includes('dicebear.com/7.x/initials')) {
    return (
      <img
        src={userAvatar}
        alt={userName}
        className={`${sizeClasses} rounded-full object-cover ring-2 ring-indigo-500/30 ${className}`}
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      title={userName}
      className={`${sizeClasses} rounded-full bg-gradient-to-tr ${gradient} text-white font-bold flex items-center justify-center shadow-sm ring-2 ring-white/10 shrink-0 ${className}`}
    >
      {getInitials(userName)}
    </div>
  );
};

export default UserAvatar;

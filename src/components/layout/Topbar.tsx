import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import { clsx } from 'clsx';

interface TopbarProps {
  onMenuClick: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onMenuClick }) => {
  const { user } = useAuthStore();

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-gray-100 text-muted transition-colors"
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>

        <div className="hidden md:flex items-center gap-2 bg-surface rounded-lg px-3 py-2 w-64">
          <Search size={16} className="text-muted shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="flex-1 bg-transparent text-sm text-dark placeholder:text-muted outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 text-muted transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand" />
        </button>

        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-dark leading-tight">{user?.fullName}</p>
            <p className="text-xs text-muted leading-tight">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

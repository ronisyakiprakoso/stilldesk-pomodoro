import { NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isRunning: boolean;
  onToggleTimer: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'desk', label: 'Desk' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'streaks', label: 'Streaks' },
  { id: 'settings', label: 'Settings' },
];

export function Header({
  activeTab,
  onSelectTab,
  isRunning,
  onToggleTimer,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DFE3DC] bg-[#F4F5F3]/95 backdrop-blur-sm dark:border-[#252C2F] dark:bg-[#14181A]/95">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark only */}
        <button
          type="button"
          onClick={() => onSelectTab('desk')}
          className="font-serif text-xl font-medium tracking-[-0.02em] text-[#1F2622] transition-opacity hover:opacity-75 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] focus-visible:ring-offset-2 rounded-sm dark:text-[#E7ECE9] dark:focus-visible:ring-[#7FA895] dark:focus-visible:ring-offset-[#14181A]"
        >
          Stilldesk
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] rounded-sm dark:focus-visible:ring-[#7FA895] ${
                  isActive
                    ? 'text-[#1F2622] dark:text-[#F0F4F2]'
                    : 'text-[#5C655F] hover:text-[#1F2622] dark:text-[#98A3A0] dark:hover:text-[#E7ECE9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#3B5E4E] dark:bg-[#7FA895]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTimer}
            className="rounded-lg bg-[#3B5E4E] px-4 py-2 text-xs font-medium text-[#FAFBF9] transition-colors duration-150 hover:bg-[#304D40] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] focus-visible:ring-offset-2 dark:bg-[#7FA895] dark:text-[#121916] dark:hover:bg-[#91B7A5] dark:focus-visible:ring-offset-[#14181A]"
          >
            {isRunning ? 'Pause timer' : 'Start focus'}
          </button>
        </div>
      </div>

      {/* Compact mobile tab strip */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center justify-around border-t border-[#DFE3DC] px-2 text-xs font-medium dark:border-[#252C2F]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative min-h-[40px] flex-1 py-2.5 text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#1F2622] dark:text-[#F0F4F2]'
                  : 'text-[#5C655F] dark:text-[#98A3A0]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-0 h-[1.5px] bg-[#3B5E4E] dark:bg-[#7FA895]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import sidebarLogo from '../Assets/sidebar_icon.png';
import profileImage from '../Assets/Oval.png';

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex sidebar flex-col">
        <div className="bg-purple w-full aspect-square flex items-center justify-center rounded-br-3xl flex-shrink-0 overflow-hidden">
          <img 
            src={sidebarLogo} 
            alt="Invoice App Logo" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col items-center gap-6 py-8 flex-1 justify-end">
          <button
            onClick={toggleTheme}
            className="p-2 hover:opacity-80 transition-opacity text-[#858BB2]"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="w-full border-t border-dark-5/50" />

          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-transparent hover:border-purple transition-colors cursor-pointer">
            <img 
              src={profileImage} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-[72px] bg-dark-3 z-50 flex items-center justify-between rounded-b-3xl">
        <div className="bg-purple h-full aspect-square flex items-center justify-center rounded-br-3xl overflow-hidden">
          <img 
            src={sidebarLogo} 
            alt="Invoice App Logo" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex items-center gap-6 pr-6">
          <button 
            onClick={toggleTheme} 
            className="p-2 text-[#858BB2]"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="w-8 h-8 rounded-full overflow-hidden">
            <img 
              src={profileImage} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>
    </>
  );
}

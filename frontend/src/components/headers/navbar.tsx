import { Mic } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '@context/authContext';
import { Button } from '../ui/button';
import UserDropDown from '@/components/headers/userDropDown';
import NavigationMenu from '@/components/headers/navigationMenu';
import AppLogo from '@/assets/appLogo.png';

export default function PublicNavbar() {
  const { currentUser, isAuthenticated } = useAuthContext();
  return (
    <nav className="bg-white/60 dark:bg-black/40 shadow-lg sticky top-0 z-50 h-16 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="flex item-center justify-between max-w-7xl mx-auto h-full">
        <div className="flex gap-10 items-center">
          <Link to="/" className="flex items-center">
            <div className="flex size-20 -mr-4">
              <img src={AppLogo} alt="applogo" className='object-cover'/>
            </div>
            <span className="text-xl font-display font-bold text-primary">Prepmate</span>
          </Link>
          <NavigationMenu className="hidden md:flex" />
        </div>

        <div className="flex items-center gap-3">
          {!isAuthenticated && (
            <>
              <Button variant="ghost" asChild>
                <Link to="/auth/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/auth/register">Create Account</Link>
              </Button>
            </>
          )}
          {isAuthenticated && currentUser && (
            <div className="flex items-center gap-5">
              <Button>
                <Link to="/interview/schedule" className="flex items-center gap-2 font-bold">
                  <Mic /> Start Interview
                </Link>
              </Button>
              <UserDropDown currentUser={currentUser} />
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

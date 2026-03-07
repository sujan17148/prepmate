import { Mic } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '@context/authContext';
import { Button } from '../ui/button';
import UserDropDown from '@/components/headers/userDropDown';
import NavigationMenu from '@/components/headers/navigationMenu';
import MobileMenu from '@/components/headers/mobileMenu';

export default function PublicNavbar() {
  const { currentUser, isAuthenticated } = useAuthContext();
  const navigate = useNavigate();
  return (
    <nav className="sticky top-0 z-50 h-16 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-3 h-full">
        {/* left-section */}
        <div className="flex  gap-10 items-center">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-display font-bold text-primary">Prepmate</span>
          </Link>
          <NavigationMenu className="hidden md:flex" />
        </div>

        {/* right-section */}
        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <div className="hidden md:flex gap-2">
              <Button variant="ghost" asChild>
                <Link to="/auth/login">Login</Link>
              </Button>

              <Button asChild>
                <Link to="/auth/register">Create Account</Link>
              </Button>
            </div>
          )}
          {isAuthenticated && currentUser && (
            <>
              <Button className="hidden md:flex" onClick={() => navigate('/interview/schedule')}>
                <Mic />
                Start Interview
              </Button>

              <UserDropDown currentUser={currentUser} />
            </>
          )}
          <MobileMenu />
        </div>
      </div>
    </nav>
  );
}

import NavigationMenu from '@/components/headers/navigationMenu';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuthContext } from '@/context/authContext';

import { Menu, Mic } from 'lucide-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Link, useNavigate } from 'react-router-dom';

export default function MobileMenu() {
  const { isAuthenticated } = useAuthContext();
  const navigate = useNavigate();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="size-6" strokeWidth={3} />
        </Button>
      </SheetTrigger>
      <VisuallyHidden>
        <SheetTitle>Navigation Menu</SheetTitle>4
        <SheetDescription>Main navigation drawer</SheetDescription>
      </VisuallyHidden>

      <SheetContent side="left" className="w-[280px] sm:w-[320px] px-3">
        <div className="flex flex-col gap-6 mt-15">
          <NavigationMenu className="flex flex-col gap-4" />

          {!isAuthenticated && (
            <>
              <Button asChild>
                <Link to="/auth/login">Login</Link>
              </Button>

              <Button asChild>
                <Link to="/auth/register">Create Account</Link>
              </Button>
            </>
          )}

          {isAuthenticated && (
            <Button onClick={() => navigate('/interview/schedule')}>
              <Mic />
              Start Interview
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

import type { AuthUser } from '@/api/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthContext } from '@/context/authContext';
import { LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  variant?: 'destructive';
  onSelect?: () => void;
  to?: string;
}

export default function UserDropDown({ currentUser }: { currentUser: AuthUser }) {
  const { signOut } = useAuthContext();

  const menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: <LayoutDashboard className="size-4" />,
      to: '/dashboard',
    },
    {
      label: 'Settings',
      icon: <Settings className="size-4" />,
      to: '/settings',
    },
    // {
    //   label: 'Upload Profile Picture',
    //   icon: <Upload className="size-4" />,
    //   onSelect: handleUploadClick,
    // },
    {
      label: 'Logout',
      icon: <LogOut className="size-4 mr-2" />,
      variant: 'destructive',
      onSelect: signOut,
    },
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex items-center gap-3 cursor-pointer">
          <Avatar className="size-10 uppercase font-bold border-3 border-purple-500">
            {currentUser.avatarUrl ? (
              <AvatarImage src={currentUser.avatarUrl} />
            ) : (
              <AvatarFallback>
                {currentUser.firstName[0]}
                {currentUser.lastName[0]}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="md:flex flex-col leading-tight hidden">
            <span className="text-sm font-medium capitalize">
              {currentUser.firstName} {currentUser.lastName}
            </span>
            <span className="text-xs text-muted-foreground">{currentUser.email}</span>
          </div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {menuItems.map((item, idx) => {
          if (item.to) {
            return (
              <DropdownMenuItem asChild key={idx}>
                <Link to={item.to} className="flex items-center gap-2">
                  {item.icon}
                  {item.label}
                </Link>
              </DropdownMenuItem>
            );
          }
          return (
            <DropdownMenuItem
              key={idx}
              onClick={item.onSelect}
              className={
                item.variant === 'destructive' ? 'text-destructive focus:text-destructive' : ''
              }
            >
              <div className="flex items-center gap-2">
                {item.icon}
                {item.label}
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

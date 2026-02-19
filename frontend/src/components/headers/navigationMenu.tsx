import { useAuthContext } from '@/context/authContext';
import { appNavItems } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { NavLink } from 'react-router-dom';

type NavLinksProps = {
  className?: string;
  linkClassName?: string;
  activeClassName?: string;
};

export default function NavigationMenu({ className, }: NavLinksProps) {
  const { isAuthenticated, isLoading } = useAuthContext();
  if (isLoading) return null;

  return (
    <nav className={cn('flex gap-4', className)}>
      {appNavItems.map((item) => {
        if (item.requiresAuth && !isAuthenticated) return null;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'text-sm font-medium text-foreground',
                isActive && cn('text-primary  font-semibold'),
              )
            }
          >
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

import { extractError } from '@/utility/extractError';
import { Alert, AlertDescription, AlertTitle } from './alert';

export const renderLoading = (label = 'Loading...') => (
  <tr>
    <td colSpan={10} className="text-center py-8 text-muted-foreground">
      {label}
    </td>
  </tr>
);

export const renderError = (error: unknown, label = 'Unable to load data') => (
  <tr>
    <td colSpan={10}>
      <Alert variant="destructive">
        <AlertTitle>{label}</AlertTitle>
        <AlertDescription>{extractError(error)}</AlertDescription>
      </Alert>
    </td>
  </tr>
);

export const renderEmptyState = (label: string) => (
  <tr>
    <td colSpan={10} className="text-center py-8 text-muted-foreground">
      {label}
    </td>
  </tr>
);

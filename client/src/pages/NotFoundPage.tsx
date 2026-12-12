import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/feedback';

export function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      message="The page you are looking for does not exist or has moved."
      action={
        <Link to="/" className="text-sm font-medium underline underline-offset-2">
          Back to events
        </Link>
      }
    />
  );
}

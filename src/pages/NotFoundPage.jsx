import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { EmptyState } from '../components/ui/index.jsx';

export default function NotFoundPage() {
  usePageTitle('Not found');
  return (
    <div className="page">
      <EmptyState title="Page not found" action={<Link to="/" className="btn btn-primary">Go to the dashboard</Link>}>
        The address does not match any page in the app.
      </EmptyState>
    </div>
  );
}

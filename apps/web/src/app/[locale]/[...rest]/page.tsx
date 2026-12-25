import { notFound } from 'next/navigation';

// Any address that matches no page: shows the site's own 404, in the visitor's language.
export default function UnknownPage() {
  notFound();
}

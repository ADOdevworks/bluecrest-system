import { redirect } from 'next/navigation';

export default function LegacyCoordinator() {
  redirect('/dashboard/coordinator');
}

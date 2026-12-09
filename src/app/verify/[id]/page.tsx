import { redirect } from 'next/navigation';

/** Old certificate links used /verify/<code>. */
export default function LegacyVerify({ params }: { params: { id: string } }) {
  redirect(`/verify?code=${encodeURIComponent(params.id)}`);
}

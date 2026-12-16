import { notFound } from 'next/navigation';
import CheckInClient from '@/components/aashram/CheckInClient';
import { AASHRAM_SESSIONS, formatSessionTime, getSession } from '@/lib/aashram';

export const dynamicParams = false;

export function generateStaticParams() {
  return AASHRAM_SESSIONS.map((s) => ({ session: s.slug }));
}

export function generateMetadata({ params }: { params: { session: string } }) {
  const s = getSession(params.session);
  return { title: s ? `${s.name} | Aashram Retreat` : 'Aashram Retreat' };
}

export default function CheckInPage({ params }: { params: { session: string } }) {
  const s = getSession(params.session);
  if (!s) notFound();
  return <CheckInClient slug={s.slug} name={s.name} time={formatSessionTime(s.start)} />;
}

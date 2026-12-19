import type { Metadata } from 'next';
import { isValidRoomCode, normalizeRoomCode } from '@/lib/room-code';
import { CallErrorState } from '@/features/call/CallErrorState';
import { VideoCallRoom } from '@/features/call/VideoCallRoom';

interface RoomPageProps {
  params: Promise<{
    code: string;
  }>;
  searchParams: Promise<{
    name?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: 'Opkald — ParentTalk',
  description: 'Deltag i et roligt videoopkald i ParentTalk.',
};

function decodeRoomParam(rawCode: string): string {
  try {
    return decodeURIComponent(rawCode);
  } catch {
    return rawCode;
  }
}

export default async function RoomPage({
  params,
  searchParams,
}: RoomPageProps) {
  const { code } = await params;
  const resolvedSearchParams = await searchParams;

  const decodedCode = decodeRoomParam(code);
  const normalizedCode = normalizeRoomCode(decodedCode);

  if (!isValidRoomCode(normalizedCode)) {
    return <CallErrorState error={{ kind: 'invalid_room' }} />;
  }

  const rawName = Array.isArray(resolvedSearchParams.name)
    ? resolvedSearchParams.name[0]
    : resolvedSearchParams.name;

  return <VideoCallRoom roomCode={normalizedCode} initialName={rawName} />;
}

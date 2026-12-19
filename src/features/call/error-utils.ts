import { DisconnectReason, MediaDeviceFailure } from 'livekit-client';

export type CallErrorKind =
  | 'invalid_room'
  | 'missing_env'
  | 'invalid_input'
  | 'permission_denied'
  | 'device_not_found'
  | 'device_in_use'
  | 'connection';

export interface CallErrorInfo {
  kind: CallErrorKind;
  message?: string;
  missingVars?: string[];
  deviceKind?: MediaDeviceKind;
}

export interface MediaNotice {
  kind: 'permission_denied' | 'device_not_found' | 'device_in_use' | 'other';
  deviceKind?: MediaDeviceKind;
  title: string;
  description: string;
}

export function formatDeviceLabel(kind?: MediaDeviceKind): string {
  if (kind === 'videoinput') return 'kamera';
  if (kind === 'audioinput') return 'mikrofon';
  return 'kamera og mikrofon';
}

export function formatDeviceLabelCapitalized(kind?: MediaDeviceKind): string {
  if (kind === 'videoinput') return 'Kamera';
  if (kind === 'audioinput') return 'Mikrofon';
  return 'Kamera og mikrofon';
}

export function mapMediaDeviceFailureToNotice(
  failure?: MediaDeviceFailure,
  kind?: MediaDeviceKind,
): MediaNotice {
  const deviceLabel = formatDeviceLabel(kind);
  const deviceLabelCap = formatDeviceLabelCapitalized(kind);

  switch (failure) {
    case MediaDeviceFailure.PermissionDenied:
      return {
        kind: 'permission_denied',
        deviceKind: kind,
        title: `Adgang til ${deviceLabel} blev afvist`,
        description:
          'Tillad adgang i Safari (tryk på aA eller sideindstillinger i adressefeltet, eller åbn Indstillinger → Safari på din iPad) og prøv derefter at slå til igen.',
      };
    case MediaDeviceFailure.NotFound:
      return {
        kind: 'device_not_found',
        deviceKind: kind,
        title: `${deviceLabelCap} blev ikke fundet`,
        description: `Vi kunne ikke finde et tilgængeligt ${deviceLabel} på enheden. Tjek at udstyret er tilsluttet og ikke slået fra.`,
      };
    case MediaDeviceFailure.DeviceInUse:
      return {
        kind: 'device_in_use',
        deviceKind: kind,
        title: `${deviceLabelCap} bruges af en anden app`,
        description: `Luk andre apps eller browserfaner, der bruger ${deviceLabel}, og prøv derefter igen.`,
      };
    default:
      return {
        kind: 'other',
        deviceKind: kind,
        title: `Kunne ikke starte ${deviceLabel}`,
        description:
          'Kontrollér tilladelserne for kamera og mikrofon i Safari, og prøv igen.',
      };
  }
}

export function isMediaPermissionOrDeviceError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const name = error.name;
  return (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'NotFoundError' ||
    name === 'DevicesNotFoundError' ||
    name === 'NotReadableError' ||
    name === 'TrackStartError' ||
    name === 'OverconstrainedError' ||
    name === 'AbortError'
  );
}

export function mapMediaErrorToNotice(
  error: unknown,
  kind?: MediaDeviceKind,
): MediaNotice {
  if (error instanceof Error) {
    if (
      error.name === 'NotAllowedError' ||
      error.name === 'PermissionDeniedError'
    ) {
      return mapMediaDeviceFailureToNotice(
        MediaDeviceFailure.PermissionDenied,
        kind,
      );
    }
    if (
      error.name === 'NotFoundError' ||
      error.name === 'DevicesNotFoundError'
    ) {
      return mapMediaDeviceFailureToNotice(MediaDeviceFailure.NotFound, kind);
    }
    if (
      error.name === 'NotReadableError' ||
      error.name === 'TrackStartError'
    ) {
      return mapMediaDeviceFailureToNotice(
        MediaDeviceFailure.DeviceInUse,
        kind,
      );
    }
  }

  return mapMediaDeviceFailureToNotice(MediaDeviceFailure.Other, kind);
}

export function mapDisconnectReasonToDanish(reason?: DisconnectReason): string {
  switch (reason) {
    case DisconnectReason.DUPLICATE_IDENTITY:
      return 'Forbindelsen blev afbrudt, fordi den samme enhed eller fane forbandt igen.';
    case DisconnectReason.SERVER_SHUTDOWN:
      return 'Opkaldsserveren blev genstartet. Tryk på Prøv igen for at oprette forbindelse igen.';
    case DisconnectReason.ROOM_DELETED:
      return 'Opkaldsrummet blev lukket. Tryk på Prøv igen for at oprette et nyt opkald i rummet.';
    case DisconnectReason.PARTICIPANT_REMOVED:
      return 'Du blev fjernet fra opkaldet.';
    case DisconnectReason.JOIN_FAILURE:
      return 'Kunne ikke oprette forbindelse til opkaldsrummet. Tjek din internetforbindelse og prøv igen.';
    default:
      return 'Forbindelsen til videoopkaldet blev afbrudt. Tjek din internetforbindelse og prøv igen.';
  }
}

export function getParticipantInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

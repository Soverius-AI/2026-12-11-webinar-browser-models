import type { PassportFields } from '../types';
import type { BookingChat } from '../useBookingChat';

interface BookingFeaturesProps {
  chat: BookingChat;
  applyPassportData(fields: PassportFields): void;
}

export function BookingFeatures(_props: BookingFeaturesProps) {
  return null;
}

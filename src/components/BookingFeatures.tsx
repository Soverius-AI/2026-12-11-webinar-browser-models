import type { PassportFields } from '../types';
import type { BookingChat } from '../useBookingChat';
import { PassportOptions } from './PassportOptions';

interface BookingFeaturesProps {
  chat: BookingChat;
  applyPassportData(fields: PassportFields): void;
}

export function BookingFeatures({
  chat,
  applyPassportData,
}: BookingFeaturesProps) {
  return <PassportOptions chat={chat} apply={applyPassportData} />;
}

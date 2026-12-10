import type { PassportFields } from '../types';
import type { BookingChat } from '../useBookingChat';
import { PassportOptions } from './PassportOptions';
import { VoiceControls } from './VoiceControls';

interface BookingFeaturesProps {
  chat: BookingChat;
  applyPassportData(fields: PassportFields): void;
}

export function BookingFeatures({
  chat,
  applyPassportData,
}: BookingFeaturesProps) {
  return (
    <>
      <VoiceControls chat={chat} />
      <PassportOptions chat={chat} apply={applyPassportData} />
    </>
  );
}

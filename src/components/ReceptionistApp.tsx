'use client';

import HeroStage from '@/components/HeroStage';
import { useVoiceSession } from '@/hooks/useVoiceSession';

const DEFAULT_BRAND_NAME =
  process.env.NEXT_PUBLIC_BRAND_NAME || 'AI Receptionist';

interface ReceptionistAppProps {
  assistantKey?: string;
  brandName?: string;
}

export default function ReceptionistApp({
  assistantKey,
  brandName,
}: ReceptionistAppProps = {}) {
  const {
    orbState,
    isMuted,
    isChatPending,
    micVolumeMotion,
    caption,
    captionSpeaker,
    errorMessage,
    messages,
    meetings,
    toastMeeting,
    conversationId,
    bookingFormOpen,
    bookingPrefill,
    startCall,
    endCall,
    toggleMute,
    sendText,
    retry,
    dismissToast,
    dismissBookingForm,
    completeInlineBooking,
    resetSession,
  } = useVoiceSession(assistantKey);

  return (
    <HeroStage
      assistantKey={assistantKey}
      brandName={brandName || DEFAULT_BRAND_NAME}
      state={orbState}
      isMuted={isMuted}
      isChatPending={isChatPending}
      volumeMotionValue={micVolumeMotion}
      caption={caption}
      captionSpeaker={captionSpeaker}
      errorMessage={errorMessage}
      messages={messages}
      meetings={meetings}
      toastMeeting={toastMeeting}
      conversationId={conversationId}
      bookingFormOpen={bookingFormOpen}
      bookingPrefill={bookingPrefill}
      onStart={startCall}
      onEnd={endCall}
      onMute={toggleMute}
      onSelectSuggestion={sendText}
      onSendText={sendText}
      onRetry={retry}
      onDismissToast={dismissToast}
      onDismissBookingForm={dismissBookingForm}
      onBookingComplete={completeInlineBooking}
      onResetSession={resetSession}
    />
  );
}

'use client';

import HeroStage from '@/components/HeroStage';
import { useVoiceSession } from '@/hooks/useVoiceSession';

const BRAND_NAME =
  process.env.NEXT_PUBLIC_BRAND_NAME || 'AI Receptionist';

export default function ReceptionistApp() {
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
  } = useVoiceSession();

  return (
    <HeroStage
      brandName={BRAND_NAME}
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

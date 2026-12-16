'use client';

import HeroStage from '@/components/HeroStage';
import { useVoiceSession } from '@/hooks/useVoiceSession';

export default function HomePage() {
  const {
    orbState,
    isMuted,
    micVolume,
    callSeconds,
    caption,
    captionSpeaker,
    errorMessage,
    messages,
    meetings,
    toastMeeting,
    startCall,
    endCall,
    toggleMute,
    sendText,
    retry,
    dismissToast,
  } = useVoiceSession();

  return (
    <HeroStage
      brandName="Velotexa IT Solution"
      state={orbState}
      isMuted={isMuted}
      volume={micVolume}
      callSeconds={callSeconds}
      caption={caption}
      captionSpeaker={captionSpeaker}
      errorMessage={errorMessage}
      messages={messages}
      meetings={meetings}
      toastMeeting={toastMeeting}
      onStart={startCall}
      onEnd={endCall}
      onMute={toggleMute}
      onSelectSuggestion={sendText}
      onSendText={sendText}
      onRetry={retry}
      onDismissToast={dismissToast}
    />
  );
}

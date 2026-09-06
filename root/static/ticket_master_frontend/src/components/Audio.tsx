// PersistentAudio.tsx
import React, { useEffect } from 'react';

const Audio: React.FC = () => {
  useEffect(() => {
    const audio = document.getElementById('background-audio') as HTMLAudioElement;
    if (audio) {// Set the volume lower for background audio
      audio.play().catch((error) => console.error("Error playing audio:", error)); // Handle error if autoplay is blocked
    }
  }, []);

  return (
    <audio loop autoPlay controls={false} id="background-audio">
      <source src="/rickroll.mp3" type="audio/mpeg" />
      Your browser does not support the audio element.
    </audio>
  );
};

export default Audio;

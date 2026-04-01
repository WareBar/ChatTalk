// useNotificationSound.ts
import sound_receive from "@/assets/sound/notification.mp3";
import sound_sent from "@/assets/sound/notification_sent.mp3";

type SoundType = "receive" | "sent";

export const useNotificationSound = () => {

  const playSound = (type: SoundType) => {
    let soundSrc: string;

    switch (type) {
      case "sent":
        soundSrc = sound_sent;
        break;
      case "receive":   
      default:
        soundSrc = sound_receive;
    }

    const audio = new Audio(soundSrc);
    audio.volume = 0.6;
    audio.currentTime = 0;
    audio.play().catch(() => {
      // autoplay might be blocked
    });
  };

  return playSound;
};
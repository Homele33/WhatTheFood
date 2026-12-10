import { useEffect, useState } from "react";

export type WakeState = "lock" | "video" | "off";

/**
 * Keep the screen on while this component is mounted.
 *
 * The Screen Wake Lock API only exists on secure pages (https or localhost). Phones in the
 * kitchen reach the app at http://<home-ip>:5174, which is not secure, so there the fallback
 * plays a tiny silent looping video: a playing video keeps most phones awake. Browsers only
 * start it after a tap, so it (re)starts on the first touch.
 */
export function useWakeLock(): WakeState {
  const [state, setState] = useState<WakeState>("off");
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    let video: HTMLVideoElement | null = null;
    let gone = false;

    const playVideo = () => {
      // A wake-lock request can fail after the page has already left cook mode.
      if (gone) return;
      if (!video) {
        video = document.createElement("video");
        video.src = "/keep-awake.mp4";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("playsinline", "");
        video.setAttribute("aria-hidden", "true");
        video.className = "keep-awake";
        document.body.append(video);
      }
      video.play().then(() => !gone && setState("video")).catch(() => {});
    };

    const request = async () => {
      if (document.visibilityState !== "visible" || gone) return;
      if ("wakeLock" in navigator) {
        try {
          sentinel = await navigator.wakeLock.request("screen");
          if (gone) return void sentinel.release();
          setState("lock");
          sentinel.addEventListener("release", () => !gone && setState("off"));
          return;
        } catch {
          // Refused (battery saver, permissions policy): fall through to the video.
        }
      }
      playVideo();
    };

    const onVisible = () => void request();
    const onTouch = () => {
      if (video?.paused) playVideo();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    addEventListener("pointerdown", onTouch);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", onVisible);
      removeEventListener("pointerdown", onTouch);
      void sentinel?.release().catch(() => {});
      video?.pause();
      video?.remove();
    };
  }, []);
  return state;
}

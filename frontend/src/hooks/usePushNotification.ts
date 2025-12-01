import { useEffect } from "react";
import api from "../utils/api";

export const urlBase64ToUint8Array = (base64String: string) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return new Uint8Array([...rawData].map((char) => char.charCodeAt(0)));
};

export const usePushNotification = (vapidPublicKey: string) => {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const registerAndSubscribe = async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          console.warn("Push notification permission not granted");
          return;
        }

        const registration = await navigator.serviceWorker.register("/service-worker.js");
        console.log("Service Worker registered:", registration);

        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
          console.log("No existing subscription, creating a new one...");
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });
          console.log("New subscription created:", subscription);
        } else {
          console.log("Existing subscription found:", subscription);
        }

        // send only the .toJSON() payload
        const response = await api.post(
          "/save-subscription/",
          subscription.toJSON(),
          { withCredentials: true }
        );

        console.log("Subscription saved to backend:", response.data);
      } catch (err) {
        console.error("Failed to register or subscribe for push notifications:", err);
      }
    };

    registerAndSubscribe();
  }, [vapidPublicKey]);
};

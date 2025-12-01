// src/App.tsx
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/index";
import { AuthProvider } from "./context/AuthContext";
import { usePushNotification } from "./hooks/usePushNotification";
import api from "./utils/api"

const VAPID_PUBLIC_KEY =
  "BGP5MPtM2rzUiwxhWFaaMr1m05ee_mFTzIArtDzWcdxYUJlKRK_aQLdNSV80WgrvAGi7JvAUKy4tcJURuHjfJn8";

function App() {
  // Register service worker and subscribe user
  usePushNotification(VAPID_PUBLIC_KEY);

  const sendTestNotification = async () => {
    try {
      await api.post(
        "/notify/",
        {
          head: "Test",
          body: "Hello from React using Axios!",
        },
        {
          headers: {
            // CSRF token if needed
            "X-CSRFToken":
              document.cookie
                .split("; ")
                .find((row) => row.startsWith("csrftoken"))
                ?.split("=")[1] || "",
          },
          withCredentials: true, // ensure cookies are sent
        }
      );
      console.log("Test notification sent!");
    } catch (err) {
      console.error("Failed to send notification:", err);
    }
  };

  return (
    <AuthProvider>
      <div className="p-4">
        <button
          onClick={sendTestNotification}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 mb-4"
        >
          Send Notification
        </button>
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  );
}

export default App;

import axios from "axios";

let cachedToken = null;
let tokenExpiry = 0;

export default async function handler(req, res) {
  const { CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN } = process.env;

  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    return res.status(500).json({ error: "Missing environment variables" });
  }

  try {
    // Refresh token if first time or expired
    if (!cachedToken || Date.now() > tokenExpiry) {
      const body = new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: REFRESH_TOKEN,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
      });

      const response = await axios.post(
        "https://sandbox.procore.com/oauth/token",
        body.toString(),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      cachedToken = response.data.access_token;
      tokenExpiry = Date.now() + (response.data.expires_in - 60) * 1000;

      console.log("Token refreshed at", new Date().toISOString());
    }

    return res.status(200).json({ access_token: cachedToken });
  } catch (err) {
    console.error("Token refresh failed:", err.response?.data || err.message);
    return res.status(500).json({ error: "Failed to refresh token" });
  }
}

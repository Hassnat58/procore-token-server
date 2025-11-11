import axios from "axios";

let cachedToken = null;
let tokenExpiry = 0;

export default async function handler(req, res) {
  // optional simple API key in query or header to restrict access
  const ACCESS_KEY = process.env.ACCESS_KEY; // set in Vercel env if you want
  const provided = req.query.key || req.headers["x-api-key"];
  if (ACCESS_KEY && provided !== ACCESS_KEY) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const { CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN } = process.env;
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    return res.status(500).json({ error: "Missing environment variables" });
  }

  try {
    if (!cachedToken || Date.now() > tokenExpiry) {
      const body = new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: REFRESH_TOKEN,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
      });

      const resp = await axios.post(
        "https://sandbox.procore.com/oauth/token",
        body.toString(),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          timeout: 15000,
        }
      );

      cachedToken = resp.data.access_token;
      tokenExpiry = Date.now() + (resp.data.expires_in - 60) * 1000;

      // Optionally log minimal info
      console.log("token refreshed, expires_in:", resp.data.expires_in);
    }

    return res.status(200).json({ access_token: cachedToken });
  } catch (err) {
    console.error("Token refresh failed:", err.response?.data || err.message);
    return res.status(500).json({ error: "Failed to refresh token" });
  }
}

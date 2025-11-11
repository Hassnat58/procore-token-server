import axios from "axios";

export default async function handler(req, res) {
  const { code } = req.query;
  const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI } = process.env;

  if (!code) return res.status(400).send("Missing ?code= from Procore OAuth");

  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
    });

    const resp = await axios.post(
      "https://sandbox.procore.com/oauth/token",
      body.toString(),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    // IMPORTANT: copy the refresh_token from response and store it securely in Vercel env
    return res.status(200).json(resp.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).json({ error: "Token exchange failed" });
  }
}

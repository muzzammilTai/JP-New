import axios from "axios";
import JWT from "jsonwebtoken";
import User from "../models/user.js";
import Session from "../models/session.js";

const getEnv = (key, fallback = "") => process.env[key] || fallback;

const CLIENT_URL = getEnv("CLIENT_URL", "http://localhost:5173");

// Google OAuth constants
const GOOGLE_CLIENT_ID = getEnv("GOOGLE_CLIENT_ID", "");
const GOOGLE_CLIENT_SECRET = getEnv("GOOGLE_CLIENT_SECRET", "");
const GOOGLE_REDIRECT_URI = getEnv(
  "GOOGLE_REDIRECT_URI",
  "http://localhost:5000/api/auth/google/callback"
);

// Facebook OAuth constants
const FACEBOOK_APP_ID = getEnv("FACEBOOK_APP_ID", "");
const FACEBOOK_APP_SECRET = getEnv("FACEBOOK_APP_SECRET", "");
const FACEBOOK_REDIRECT_URI = getEnv(
  "FACEBOOK_REDIRECT_URI",
  "http://localhost:5000/api/auth/facebook/callback"
);

const issueJwtAndRedirect = async (res, user) => {
  const token = JWT.sign({ _id: user._id }, process.env.JWT_SECRET);
  await new Session({ email: user.email, token }).save();

  const url = new URL("/auth/callback", CLIENT_URL);
  url.searchParams.set("token", token);
  url.searchParams.set("id", String(user._id));
  url.searchParams.set("name", user.name || "");
  url.searchParams.set("email", user.email || "");
  if (user.avatar) url.searchParams.set("avatar", user.avatar);
  url.searchParams.set("role", user.role || "user");

  return res.redirect(url.toString());
};

const upsertSocialUser = async ({
  provider,
  providerId,
  name,
  email,
  avatar,
}) => {
  let safeEmail = email;
  if (!safeEmail) {
    safeEmail = `${providerId}@${provider}.local`;
  }

  let user = await User.findOne({ email: safeEmail });
  if (!user) {
    user = await User.create({
      name: name || "User",
      email: safeEmail,
      provider,
      providerId,
      avatar,
      role: "user",
    });
  } else {
    user.provider = provider;
    user.providerId = providerId;
    if (avatar) user.avatar = avatar;
    if (name && !user.name) user.name = name;
    await user.save();
  }
  return user;
};

export const redirectToGoogle = async (req, res) => {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: [
      "openid",
      "email",
      "profile",
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
  });
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return res.redirect(url);
};

export const handleGoogleCallback = async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ message: "Missing code" });

    const tokenParams = new URLSearchParams({
      code: String(code),
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    });
    const tokenResp = await axios.post(
      "https://oauth2.googleapis.com/token",
      tokenParams.toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const accessToken = tokenResp.data.access_token;
    const userInfoResp = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const { sub, name, email, picture } = userInfoResp.data;

    const user = await upsertSocialUser({
      provider: "google",
      providerId: sub,
      name,
      email,
      avatar: picture,
    });

    return issueJwtAndRedirect(res, user);
  } catch (error) {
    console.error("Google OAuth error:", error?.response?.data || error.message);
    return res.status(500).json({ message: "Google authentication failed" });
  }
};

export const redirectToFacebook = async (req, res) => {
  const params = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,
    redirect_uri: FACEBOOK_REDIRECT_URI,
    response_type: "code",
    scope: ["email", "public_profile"].join(","),
  });
  const url = `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;
  return res.redirect(url);
};

export const handleFacebookCallback = async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ message: "Missing code" });

    const tokenParams = new URLSearchParams({
      client_id: FACEBOOK_APP_ID,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      client_secret: FACEBOOK_APP_SECRET,
      code: String(code),
    });
    const tokenResp = await axios.get(
      `https://graph.facebook.com/v18.0/oauth/access_token?${tokenParams.toString()}`
    );

    const accessToken = tokenResp.data.access_token;
    const profileResp = await axios.get(
      `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`
    );
    const { id, name, email } = profileResp.data;
    const avatar = profileResp.data?.picture?.data?.url;

    const user = await upsertSocialUser({
      provider: "facebook",
      providerId: id,
      name,
      email,
      avatar,
    });

    return issueJwtAndRedirect(res, user);
  } catch (error) {
    console.error("Facebook OAuth error:", error?.response?.data || error.message);
    return res.status(500).json({ message: "Facebook authentication failed" });
  }
};


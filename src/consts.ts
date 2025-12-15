import dotenv from "dotenv";
import "dotenv/config";
dotenv.config();

export const appInstallationId = "50b39053-c717-44d6-83a7-3ab7007278fd"
export const tricountApiUrl = "https://api.tricount.bunq.com/"
export const sessionRegistryurl = "v1/session-registry-installation";
export const tricountInstanceKey = 'adbCiPsQlhTnZrrCQc'
export const publicKey = process.env.VITE_PUBLIC_KEY?.replace(/\\n/g, "\n") || '';
export const DISCORD_TOKEN = process.env.DISCORD_TOKEN || '';
export const CHANNEL_ID = process.env.CHANNEL_ID || '';

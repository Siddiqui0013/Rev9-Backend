import dotenv from "dotenv";
import { google } from "googleapis";

dotenv.config();

const client_id = process.env.GOOGLE_CLIENT_ID
const client_secret = process.env.GOOGLE_CLIENT_SECRET
const redirect_uri = process.env.GOOGLE_REDIRECT_URI

// // console.log("Sfsdfsff", client_id);


const oauth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirect_uri
);

const scopes = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.modify"
];

// const url = oauth2Client.generateAuthUrl({
//   access_type: "offline",
//   scope: scopes
// });

// console.log(url);

const code = "4/0AeoWuM_99qOzROKkS47aWWoL7g-SFaT2ne2GF40NrOJaIMZN4BO1IlK8FAuY4UgSOd8J6A"

const { tokens } = await oauth2Client.getToken(code);

console.log(tokens);  
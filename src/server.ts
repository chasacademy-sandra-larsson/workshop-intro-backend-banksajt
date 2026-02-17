import express from "express";
import cors from "cors";
import { query } from "./db";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Generera ett 6-siffrigt nummer som används som engångslösenord (token)
function generateOTP(): string {
  const otp = Math.floor(100000 + Math.random() * 900000);
  return otp.toString();
}

// Din kod här. Skriv dina routes:

 // 1. Skapa en användare - `POST /users`

 // 2 Logga in - `POST /sessions` (spara token)
  
 // 3. Kolla saldo - `POST /me/accounts` (skicka med token)

 // 4. Sätt in pengar - `POST /me/accounts/transactions` (skicka med token och amount)

 // 5. Kolla saldo igen - `POST /me/accounts` (verifiera att saldot uppdaterats)

// Starta servern
app.listen(port, () => {
  console.log(`Bankens backend körs på http://localhost:${port}`);
});

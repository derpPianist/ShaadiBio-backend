import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export const createAccessToken = (account) => {
  try {
    const payload = {
      jti: randomUUID(), //serves as token identifier to be later used for troubleshooting
      sub: account.userId,
      email: account.email,
      profileCompleted: account.profileCompleted
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET,{
      expiresIn: "1m", 
    });

    return token
  } catch (error) {

    return error
  }
};

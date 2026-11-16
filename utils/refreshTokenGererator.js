import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export const createRefreshToken = (account) => {
  try {
    const payload = {
      jti: randomUUID(), //serves as token identifier to be later used for troubleshooting
      sub: account.userId,
      email: account.email,
      profileCompleted: account.profileCompleted,
      timeStamp: account.timestamps, 
    };

    const token = jwt.sign(payload, process.env.JWT_REFRESH,{
      expiresIn: "7d",
    });

    return token;
  } catch (error) {
    return error;
  }
};

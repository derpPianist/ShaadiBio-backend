import UserAccount from "../../models/userAccounts.model.js";
import crypto from "node:crypto";
import sendOtpByMail from "../../utils/sendOtpByMail.js";
import { Op } from "sequelize";
import { redisClient } from "../../database/redisConn.js";

export const findUserAndSendOTP = async (req, res) => {

  const query = req.body?.query; //email or phone number

  //console.log("Query: ", query);

  if (!query || query.length === 0 || typeof(query) !== "string") {
    return res.status(400).json({
      message:
        "Invalid input provided, please provide the correct input and try again",
    });
  }

  const normalize = (v) => v.trim();

  const key = `pwr:${normalize(query)}`

  //rate Limit check
  const existenceCheck = await redisClient.hGetAll(key); 

  //Check if otp has been dispatched
  if(existenceCheck.otpStatus === "dispatched"){
    return res.status(429).json({
      message: "Otp has been dispatched recently, please try again later."
    })
  }

  //successfully password reset was made or all attempts exhausted
  if(existenceCheck.matched === "true" || (existenceCheck.matched === "false" && Number(existenceCheck.remainingAttempts) <= 0)){
    return res.status(429).json({
      message: "Password reset has been performed recently or all attempts have been exhausted, please try again later"
    })
  }

  const account = await UserAccount.findOne({
    where: {
      [Op.or]: [{ email: query }, { phone_number: query }],
    },
  }); //null or our result

  if (!account) {
    return res.status(200).json({
      message: "The requested account was not found in the database",
    });
  }

  const otp = String(crypto.randomInt(100000, 999999)); //must be string

  const maskedEmail = (email) => {
    const words = email.split("@");

    let main = words[0].split("");

    let i;

    for (i = 0; i < main.length; i++) {
      if (i !== 0 && i !== main.length - 1) {
        main[i] = "*";
      }
    }

    let encryptedMail = main.join("") + "@" + words[1];

    return encryptedMail;
  };

  try {
    const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");

    const otpTtl = 300;

    const MAX_ATTEMPTS = String(3);

    await redisClient.hSet(
      key,
      {
        hashedOTP: hashedOTP,
        remainingAttempts: MAX_ATTEMPTS,
        matched: "false", 
        otpStatus: "not dispatched"
      },
    );

    await redisClient.expire(key, otpTtl); //5 min ttl

    const SMTPResponse = await sendOtpByMail(otp, account.email);

    if (SMTPResponse && SMTPResponse.accepted.length > 0) {
      redisClient.hSet(key, {otpStatus: "dispatched"});
      return res.status(200).json({
        message: `OTP sent to ${maskedEmail(account.email)}`,
        identifier: query,
      });
    }else{
      await redisClient.del(key)
      return res.status(502).json({
        message: "Unable to send OTP right now. Please try again later."
      })
    }
  } catch (error) {
    await redisClient.del(key)
    console.error("Error Sending OTP (Reset Password): ", error);
    return res.status(500).json({
      message:
        "Something went wrong at sending OTP by mail, please try again later",
      error: error,
    });
  }
};

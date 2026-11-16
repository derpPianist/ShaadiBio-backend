import { redisClient } from "../../database/redisConn.js";
import crypto from "node:crypto";

const normalizeIdentifier = (id) => id.trim();

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

export const authenticateUserForPasswordChange = async (req, res) => {
  const identifier = req.body?.identifier;
  const receivedOTP = req.body?.otp; //string

  //Check for empty data
  if (!identifier || !receivedOTP) {
    return res.status(400).json({
      message: "No identifier or OTP received",
    });
  }

  // Check for invalid identifiers. Todo: Make better identifier checks
  if (
    typeof identifier !== "string" ||
    identifier.trim() === "" ||
    identifier.length > 254
  ) {
    return res.status(400).json({
      message: "Invalid Identifier",
    });
  }

  //Check for invalid OTP
  if (typeof receivedOTP !== "string" || !/^\d{6}$/.test(receivedOTP)) {
    return res.status(400).json({
      message: "Please enter a valid OTP",
    });
  }

  // Encrypt otp
  const encryptedOTP = crypto
    .createHash("sha256")
    .update(receivedOTP)
    .digest("hex");

  const key = `pwr:${normalizeIdentifier(identifier)}`;

  try {
    //Check for existence of a key

    if (!(await redisClient.exists(key))) {
      return res.status(404).json({
        message: "OTP expired or not requested, please restart the process",
      });
    }

    // decrement -> remove phantom key -> check for remaining attempts -> read again (if expired while execution, we can return) -> check match -> send castle token

    const remaining = await redisClient.hIncrBy(key, "remainingAttempts", -1);

    if (remaining < 0) {
      // const isRealRecord = await redisClient.hExists(key, "hashedOTP");

      // if (!isRealRecord) {
      //   await redisClient.del(key);
      //   return res.status(404).json({
      //     message: "OTP expired or not requested, please restart the process",
      //   });
      // }

      return res.status(403).json({
        message: "All attempts exhausted, please try after sometime",
      });
    }

    //Get the updated record
    const data = await redisClient.hGetAll(key);

    if (!data.hashedOTP) {
      return res.status(404).json({
        message: "OTP expired or not requested, please restart the process",
      });
    }

    if (data.matched === "true") {
      console.log("403 1st handler");
      return res.status(403).json({
        message: "Reset password on cooldown, please try after sometime",
      });
    }

    const isMatch = encryptedOTP === data.hashedOTP;

    if (!isMatch) {
      return res.status(400).json({
        message: `Incorrect OTP, you have ${remaining} tries left.`,
      });
    }

    //const claimed = await redisClient.hSetNX(key, "matched", "true");

    // 0: If the key exist and no operation was performed
    // 1: If the key did not exist and the value was successfully set

    // if (!claimed) {
    //   console.log("claimed: ", claimed) // 0
    //   console.log("403 2nd handler");
    //   return res.status(403).json({
    //     message: "Reset password on cooldown, please try after sometime",
    //   });
    // }

    await redisClient.multi().hSet(key, {matched: "true"}).expire(key, 1800).exec()

    //await redisClient.expire(key, 1800); // 30 min cooldown

    const castleToken = crypto.randomBytes(32).toString("hex");
    const resetKey = `reset:${sha256(castleToken)}`; // store only the hash

    await redisClient
      .multi() //redis goes into a transaction allowing multiple calls to happen
      .hSet(resetKey, { identifier: identifier, set: "pending" })
      .expire(resetKey, 300)
      .exec(); //executes all commands in order

    return res.status(200).json({
      message: "OTP matched successfully. Proceed to change your password",
      castleToken: castleToken, // raw token goes to the client only
    });
  } catch (error) {
    console.error("Error in authenticateUserForPasswordChange: ", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

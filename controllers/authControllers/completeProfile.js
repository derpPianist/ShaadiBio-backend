import chalk from "chalk";
import crypto from "crypto";
import UserAccount from "../../models/userAccounts.model.js";
import { hashedText } from "../../utils/hashing.js";
import { validatePassword } from "../../utils/validatePassword.js";
import { validatePhoneNumber } from "../../utils/validatePhoneNumber.js";
import { createAccessToken } from "../../utils/accessTokenGenerator.js";
import { createRefreshToken } from "../../utils/refreshTokenGererator.js";
import Refresh_Session from "../../models/refreshSession.model.js";

export default async function completeProfile(req, res) {
  console.log("Body: ", req.body);

  try {
    const requiredFields = [
      "full_name",
      "email",
      "googleId",
      "password",
      "phone_number",
      "gender",
      "date_of_birth",
      "city",
    ];

    const missingFields = [];

    for (let i = 0; i < requiredFields.length; i++) {
      let field = requiredFields[i];

      if (
        req.body[field] === "" ||
        req.body[field] === null ||
        req.body[field] === undefined
      ) {
        missingFields.push(field);
      }
    }

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: "Please fill out all the required fields",
        missingFields: missingFields,
      });
    }

    const passwordCheck = validatePassword(req.body.password);
    const phoneCheck = validatePhoneNumber(req.body.phone_number);

    if (!passwordCheck.valid || !phoneCheck.valid) {
      let error = passwordCheck.error || phoneCheck.error;
      return res.status(400).json({
        error: error,
      });
    }

    const existingProfile = await UserAccount.findOne({
      where: { phone_number: req.body["phone_number"] },
    });

    if (existingProfile) {
      return res.status(403).json({
        message: "An account already exists with this phone number.",
      });
    }

    let newAccount = await UserAccount.create({
      full_name: req.body["full_name"],
      email: req.body["email"],
      password: await hashedText(req.body["password"]),
      googleId: req.body["googleId"],
      phone_number: req.body["phone_number"],
      gender: req.body["gender"],
      date_of_birth: req.body["date_of_birth"],
      city: req.body["city"],
      profileCompleted: true,
    });

    console.log("newAccount: ", newAccount);

    const { password, ...account } = newAccount.toJSON();

    const accessToken = createAccessToken(account);
    const refreshToken = createRefreshToken(account);

    const tokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");
    const deviceIP =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket.remoteAddress ||
      null;

    const refreshSession = await Refresh_Session.create({
      userId: account.userId,
      hashed_token: tokenHash,
      deviceIPV4: deviceIP,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // todo: set to true in prod
      sameSite: "lax", // todo: set to strict in prod
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "Account successfully created",
      account: account,
      accessToken: accessToken,
    });
    
  } catch (error) {
    console.error(chalk.redBright("Error in complete-profile: ", error));
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
}

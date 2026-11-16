import jwt from "jsonwebtoken";
import { redisClient } from "../database/redisConn.js";
import chalk from "chalk";

export const authMiddleware = async (req, res, next) => {
  try {
    // Extract the access token from the header
    const accessHeader = req.headers.authorization;

    if (!accessHeader) {
      return res.status(401).json({ message: "No token detected" });
    }

    const accessToken = accessHeader.split(" ")[1];

    //Check if tokens are not blank / null / blank line
    if(!accessToken || accessToken === ' '){
      console.log(chalk.red("Token is Invalid"));
      return res.status(401).json({message: "Token is Invalid"}); ///
    }

    // Check blacklist BEFORE verify
    const isBlacklisted = await redisClient.get(`bl_${accessToken}`);
    if (isBlacklisted) {
      chalk.redBright(console.log("from middleware: Request using revoked tokens"))
      return res.status(403).json({ message: "Request using revoked tokens" });
    }

    // Verify and extract the payload of userId, email, Gender
    const verifiedToken = jwt.verify(accessToken, process.env.JWT_SECRET);

    req.user = verifiedToken;
    console.log(chalk.yellow("req.user: ", req.user));

    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      chalk.yellow(console.log("from middleware: Token expired"))
      return res.status(401).json({ message: "Token expired" });
    }
    console.log(chalk.bgRedBright("Error from middleware: ", error))
    chalk.yellow(console.log("from middleware: Token invalid"))
    return res.status(401).json({ message: "Invalid token" });
  }
};
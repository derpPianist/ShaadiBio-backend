import chalk from "chalk";
import { createAccessToken } from "../../utils/accessTokenGenerator.js"
import { createRefreshToken } from "../../utils/refreshTokenGererator.js";
import Refresh_Session from "../../models/refreshSession.model.js";
import crypto from 'crypto'

export default async function oauthHandler(req, res) {
    
    try {

        const userId = req.user["userId"]

        // if an account is not present -> redirect to complete account
        if(!userId){

            return res.redirect(`http://localhost:3000/complete-account?googleId=${req.user["googleId"]}&full_name=${req.user["full_name"]}&email=${req.user["email"]}`) // TODO: Change localhost to production link later

        // if an account is present -> provide access and redirect to dashboard
        }else{

            const accessToken = createAccessToken(req.user)        
            const refreshToken = createRefreshToken(req.user)

            console.log(chalk.blue("Issued token at login: "), chalk.bgMagenta(refreshToken)) //

            const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

            const deviceIP = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress || null

            const refreshSession = await Refresh_Session.create({
                userId: req.user.userId,
                hashed_token: tokenHash,
                deviceIPV4: deviceIP,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            })

            res.cookie("refreshToken", refreshToken, {
              httpOnly: true,
              secure: false, // todo: set to true in prod
              sameSite: "lax", // todo: set to strict in prod
              maxAge: 7 * 24 * 60 * 60 * 1000,
            });

            return res.redirect(`http://localhost:3000/oauthSuccess?accessToken=${accessToken}&id=${userId}`)
        }
        
    } catch (error) {
        console.error(chalk.red("Error in oauthHandler: ", error))
        return res.status(500).json({
            message: "Internal Server Error",
            error: error
        })
    }

}
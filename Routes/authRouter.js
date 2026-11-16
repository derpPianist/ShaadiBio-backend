import { Router } from "express";
import UserRegister from "../controllers/authControllers/registerProfile.js";
import jwtLogin from "../controllers/authControllers/login.js";
import chalk from "chalk";
import logout from "../controllers/authControllers/logout.js";
import { refreshToken } from "../controllers/authControllers/refreshToken.js";
import verifyOtp from "../controllers/authControllers/verifyOtp.js";
import resendOtp from "../controllers/authControllers/resendOtp.js";
import passport from 'passport'
import oauthHandler from "../controllers/authControllers/oauthHandler.js";
import completeProfile from "../controllers/authControllers/completeProfile.js";
import { findUserAndSendOTP } from "../controllers/authControllers/findUserAndSendOTP.js";
import { authenticateUserForPasswordChange } from "../controllers/authControllers/authenticateUserForPasswordChange.js";
import { resetPassword } from "../controllers/authControllers/resetPassword.js";

const authRouter = Router()

authRouter.post('/register', (req, res) => {
    const response = UserRegister(req, res)
    return response
})

authRouter.post('/login', (req, res) => {
    const response = jwtLogin(req, res)
    return response
})

authRouter.post('/validate', (req, res) => {
    const response = verifyOtp(req, res)
    return response
})

authRouter.post('/resend-otp', (req, res) => {
    const response = resendOtp(req, res);
    return response;
})

authRouter.post('/logout', (req, res) => {
    console.log(chalk.blue("logout route activated"))
    const response = logout(req, res)
    return response
})

authRouter.post('/refreshToken', (req, res) => {
    const response = refreshToken(req, res)
    return response
})

authRouter.get(
    "/login/federated/google", passport.authenticate("google", {scope: ['email', 'profile'], })
);

authRouter.get('/oauth2/redirect/google', 
    passport.authenticate('google', {
        session: false
    }), async(req, res) => {
        console.log(req.user)
        const response = oauthHandler(req, res)
        return response

    }
);

authRouter.post('/complete-profile', async(req, res) => {
    const response = completeProfile(req, res)
    return response
})

authRouter.post('/find-user-existence-for-pwReset-then-send-otp', async(req, res) => {
    const response = findUserAndSendOTP(req, res);
    return response
})

authRouter.post('/password-reset-otp-verification', async(req, res) => {
    const response = authenticateUserForPasswordChange(req, res);
    return response
})

authRouter.post('/reset-password-in-db', async(req, res) => {
    const response = resetPassword(req, res);
    return response
})

export default authRouter
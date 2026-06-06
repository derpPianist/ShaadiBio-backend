import passport from "passport";
import { Strategy as googleStrategy } from "passport-google-oauth20";
import UserAccount from "../models/userAccounts.model.js";

passport.use(
  new googleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/api/v1/auth/oauth2/redirect/google",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const fullName = profile.displayName;
        const googleId = profile.id;

        let user = await UserAccount.findOne({ where: { googleId: googleId } });

        if(user){
          return done(null, user);
        }else{
          let findByEmail = await UserAccount.findOne({where: {email: email}});
          if(findByEmail){
            findByEmail.googleId = googleId
            await findByEmail.save()
            return done(null, findByEmail)
          }else{
            let newUser = {
              email: email,
              googleId: googleId,
              full_name: fullName
            }
            return done(null, newUser)
          }
        }
      } catch (err) {
        return done(err, null);
      }
    },
  ),
);

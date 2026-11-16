import { Op } from "sequelize";
import { redisClient } from "../../database/redisConn.js";
import UserAccount from "../../models/userAccounts.model.js";
import { hashedText } from "../../utils/hashing.js";
import { validatePassword } from "../../utils/validatePassword.js";
import crypto from 'node:crypto';


const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

export const resetPassword = async(req, res) => {

    const castleToken = req.body.castleToken; 
    const newPassword = req.body.password; 


    if(!castleToken){
        return res.status(400).json({
            message: "Invalid castleToken. Please enter the correct castleToken"
        });
    }

    if(!(/^[0-9a-f]{64}$/.test(castleToken))){
        return res.status(400).json({
            message: "Invalid castleToken. Please enter the correct castleToken"
        });
    }

    const validPassword = validatePassword(newPassword)

    if(!validPassword.valid){
        return res.status(400).json({
            message: validPassword.error
        });
    }

    const key = `reset:${sha256(castleToken)}`;

    const data = await redisClient.hGetAll(key);

    console.log("data: ", data)

    if(Object.keys(data).length === 0){
        return res.status(400).json({
            message: "Request not found"
        }); 
    }

    if(data.set === "complete"){
        return res.status(400).json({
            message: "Password has been changed recently, please try again later"
        });
    }

    const id = data.identifier;

    const hashedNewPassword = await hashedText(newPassword);

    const modifiedAccount = await UserAccount.update({
        password: hashedNewPassword
    }, {
        where: {
            [Op.or] : [
                {email: id}, 
                {phone_number: id}
            ]
        }
    });

    await redisClient.hSet(key, {
        set: "complete"
    });

    await redisClient.expire(key, 1800);

    return res.status(201).json({
        message: "Account password has been changed", 
        modifiedAccount: modifiedAccount
    })
}
import UserAccount from "../../models/userAccounts.model.js";
import profiles from "../../models/profiles.model.js";

export const getProfile = async(req, res) => {
    try {
        const userId = req.user?.sub
        console.log("userId: ", userId)
        if(!userId){
            return res.status(400).json({
                error: "ID not detected"
            })
        }
        const account = await UserAccount.findOne({
            where: {
                userId: userId
            }
        })
        if(!account){
            return res.status(404).json({
                message: "Account not fount"
            })
        }
        const userProfiles = await profiles.findAll({
            where: {
                userId: userId
            }
        })

        ///console.log("list of profiles: ", userProfiles);

        return res.status(200).json({
            message: "Success", 
            profiles: userProfiles
        })
    } catch (error) {
        console.error("Error at get-profiles: ", error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}
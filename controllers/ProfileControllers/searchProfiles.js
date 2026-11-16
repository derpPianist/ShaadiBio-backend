import profiles from "../../models/profiles.model.js"
import { Op } from "sequelize";
import chalk from "chalk";

export const searchProfiles = async(req, res) => {

    const query = req.query?.query; 
    const userId = req.user?.sub;

    //console.log("Query in search: ", query)

    // Search by name / phone number / email / education / occupation

    try {
        const data = await profiles.findAll({
            where: {
                [Op.or]: [
                    {name: {[Op.like]: `%${query}%`}}, 
                    {contact_number: {[Op.like]: `%${query}%`}}, //Use like for partial matches
                    {contact_email: {[Op.like]: `%${query}%`}},
                    {education: {[Op.like]: `%${query}%`}},
                    {occupation: {[Op.like]: `%${query}%`}},
                ], 
                userId: userId,
            }
        })

        return res.status(200).json({
            message: "Search Results returned", 
            searchResults: data, 
        })

    } catch (error) {
        if (error.name === "SequelizeDatabaseError") {
              return res.status(400).json({
                message: "Invalid ID format",
              });
            } else if (error.name === "SequelizeConnectionTimedOutError") {
              return res.status(504).json({
                message: "Unable to reach the server, please try again later",
              });
            } else if (error.name === "SequelizeConnectionRefusedError") {
              return res.status(503).json({
                message:
                  "Unable to perform this action at the moment, please try again later",
              });
            } else if (error.name === "SequelizeAccessDeniedError") {
              return res.status(500).json({
                message:
                  "A configuration error occurred on the server, please contact support staff",
              });
            } else {
              console.error(chalk.redBright("Error in searching profile: "), error);
              return res.status(500).json({
                message: "Internal Server Error",
            });
        }
    }
}
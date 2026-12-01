import chalk from "chalk";
import profiles from "../../models/profiles.model.js";

export const updateProfile = async (req, res, imageUrl) => {
  try {
    const body = req.body;
    const id = body.id;

    console.log(chalk.blue("req.user: "), id);

    console.log(chalk.blue("req.body in updateProfile controller: "), body);

    const requiredFields = [
      "fullName",
      "gender",
      "DOB",
      //"timeOfBirth",
      //"height",
      "complexion",
      "occupation",
      "education",
      "fathers_name",
      "fathers_occupation",
      "income",
      "mothers_name",
      "mothers_occupation",
      "no_of_siblings",
      "contact_person",
      "contact_number",
      "contact_email",
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return res.status(400).json({
          message: `Missing required field: ${field}`,
        });
      }
    }

    if (!imageUrl) {
      return res.status(400).json({
        message: "Profile image is required",
      });
    }

    const updatedProfile = await profiles.update(
      {
        name: body.fullName,
        gender: body.gender.toLowerCase(),
        DOB: body.DOB,
        //height: body.height,
        //timeOfBirth: body.timeOfBirth,
        complexion: body.complexion.toLowerCase(),
        occupation: body.occupation,
        income: body.income || null,
        education: body.education,
        fathers_name: body.fathers_name,
        fathers_occupation: body.fathers_occupation,
        mothers_name: body.mothers_name,
        mothers_occupation: body.mothers_occupation,
        no_of_siblings: body.no_of_siblings,
        contact_person: body.contact_person,
        contact_number: body.contact_number,
        contact_email: body.contact_email,
        residential_address: body.residential_address || null,
        image_url: imageUrl,
      },
      {
        where: {
          id: id,
        },
      },
    );

    return res.status(200).json({
      message: "Profile successfully updated",
      profileInfo: updatedProfile,
    });
  } catch (error) {
    if (error.name === "SequelizeDatabaseError") {
      return res.status(400).json({
        message: "Essential Resource not found",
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
      console.error(chalk.redBright("Error in updating profile: "), error);
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }
};

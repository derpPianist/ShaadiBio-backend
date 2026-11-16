import chalk from "chalk";
import profiles from "../../models/profiles.model.js";

export default async function (req, res) {
  const id = req.body.id;
  if (!id) {
    return resizeBy.status(400).json({
      message: "Profile ID not found",
    });
  }

  try {
    const destroyedData = await profiles.destroy({
      where: {
        id: id,
      },
    });

    return res.status(200).json({
      message: "Profile successfully removed",
      data: destroyedData,
    });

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
      console.error(chalk.redBright("Error in deleting profile: "), error);
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }
}

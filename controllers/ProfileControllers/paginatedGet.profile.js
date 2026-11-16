import profiles from "../../models/profiles.model.js";

export const paginatedGet = async (req, res) => {
  const userId = req.user?.sub;

  if(!userId){
    return res.status(400).json({
      message: "No user ID detected"
    });
  }

  let page = req.query?.page;
  const limit = 10;

  if (page < 1) page = 1;

  const offset = (page - 1) * limit;

  try {
    const { count, rows } = await profiles.findAndCountAll({
      //tells us the total number of records but will show number of records equal to the limit
      where: {
        userId: userId,
      },
      limit: limit,
      offset: offset,
    });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      data: rows,
      meta: {
        totalItems: count, // Total items matching criteria in the database
        itemCount: rows.length, // Number of items on this current page
        itemsPerPage: limit,
        totalPages: totalPages,
        currentPage: page,
      },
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
      console.error(
        chalk.redBright("Error in paginated profile fetch: "),
        error,
      );
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }
};

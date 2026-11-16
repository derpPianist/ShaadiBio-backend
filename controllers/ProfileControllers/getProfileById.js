import profiles from "../../models/profiles.model.js";

export const getProfileById = async (req, res) => {
  const profileId = req.query.id;

  if (!profileId || profileId.trim() === "") {
    return res.status(400).json({
      message: "Please enter the id for the profile.",
    });
  }

  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      profileId,
    )
  ) {
    return res.status(400).json({
      message: "Please enter the proper id",
    });
  }

  try {
    const requestedProfile = profiles.findOne({
      where: {
        userId: profileId,
      },
    });

    if(!requestedProfile){
        return res.status(200).json({
            message: "Requested profile not found"
        })
    }

    return res.status(200).json({
        message: "Requested profile was found", 
        profile: requestedProfile,
    })
  } catch (error) {

    console.error("Error in finding profile by ID: ", error);
    return res.status(500).json({
        message: "Internal Server Error"
    })
  }
};

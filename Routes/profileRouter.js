import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { createProfile } from "../controllers/ProfileControllers/create.profile.js";
import { getProfile } from "../controllers/ProfileControllers/get.profile.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import chalk from "chalk";
import deleteProfile from "../controllers/ProfileControllers/deleteProfile.js";
import { updateProfile } from "../controllers/ProfileControllers/updateProfile.js";
import { paginatedGet } from "../controllers/ProfileControllers/paginatedGet.profile.js";
import { searchProfiles } from "../controllers/ProfileControllers/searchProfiles.js";

const profilesRouter = Router()

profilesRouter.post('/create-profile', authMiddleware, upload.single("avatar"), async(req, res) => {

    console.log("Payload: ", req.body)

    if (!req.file) {
        return res.status(400).json({ message: "Avatar is required" });
    }

    const localPath = req.file.path;

    const cloudinaryResponse = await uploadOnCloudinary(localPath);

    const response = await createProfile(req, res, cloudinaryResponse.secure_url);

    return response;
})

profilesRouter.get('/get-profile', authMiddleware, async(req, res) => {
    const response = await getProfile(req, res)
    return response
})

profilesRouter.get('/paginated-get-profile', authMiddleware, async(req, res) =>{
    const response = await paginatedGet(req, res)
    return response
})

profilesRouter.get('/search-profile', authMiddleware, async(req, res) => {
    const response = await searchProfiles(req, res)
    return response
})

profilesRouter.delete('/delete-profile', authMiddleware, async(req, res) => {
    const response = await deleteProfile(req, res)
    return response
})

profilesRouter.patch('/update-profile', upload.single("avatar"), async(req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "Avatar is required" });
    }

    const localPath = req.file.path;

    const cloudinaryResponse = await uploadOnCloudinary(localPath);
    const response = await updateProfile(req, res, cloudinaryResponse.secure_url)
    return response
})
 
profilesRouter.get('/test', authMiddleware, (req, res) => {
    console.log(chalk.green("Middleware test successful"));

    return res.status(200).json({
        message: "test middleware active"
    })
} ) 

export default profilesRouter

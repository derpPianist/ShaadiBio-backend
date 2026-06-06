import UserAccount from "../../models/userAccounts.model";
import { hashedText } from "../../utils/hashing.js";
import { validatePassword } from "../../utils/validatePassword.js";
import { validatePhoneNumber } from "../../utils/validatePhoneNumber.js";

export default async function completeProfile(req, res) {
  const requiredFields = [
    "full_name",
    "email",
    "googleId",
    "password",
    "phone_number",
    "gender",
    "date_of_birth",
    "city",
  ];

  const missingFields = [];

  for (i = 0; i < requiredFields.length; i++) {
    let field = requiredFields[i];

    if (
      req.body[field] === "" ||
      req.body[field] === null ||
      req.body[field] === undefined
    ) {
      missingFields.push[req.body[field]];
    }
  }

  if (missingFields.length > 0) {
    return res.status(400).json({
      error: "Please fill out all the required fields",
      missingFields: missingFields,
    });
  }

  const passwordCheck = validatePassword(req.body.password);
  const phoneCheck = validatePhoneNumber(req.body.phone_number);

  if (!passwordCheck.valid || !phoneCheck.valid) {
    let error = passwordCheck.error || phoneCheck.error;
    res.status(400).json({
      error: error,
    });
  }

  const existingProfile = await UserAccount.findOne({
    where: { phone_number: req.body["phone_number"] },
  });

  if (existingProfile) {
    res.status(403).json({
      message: "An account already exists with this phone number.",
    });
  }

  let newAccount = UserAccount.create({
    full_name: req.body["full_name"],
    email: req.body["email"],
    password: hashedText(req.body["password"]),
    googleId: req.body["googleId"],
    phone_number: req.body["phone_number"],
    gender: req.body["gender"],
    date_of_birth: req.body["date_of_birth"],
    city: req.body["city"],
    profileCompleted: true,
  });

  res.status(201).json({
    message: "Account successfully created",
    account: newAccount,
  });
}

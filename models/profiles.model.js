import { sequelize } from "../database/dbConn.js";
import { DataTypes } from "sequelize";
import UserAccount from "./userAccounts.model.js";

const profiles = sequelize.define(
  "profiles",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      references: {
        model: UserAccount,
        key: "userId",
      },
      onDelete: "CASCADE",
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    gender: {
      type: DataTypes.ENUM("male", "female", "other"),
      allowNull: false,
    },
    DOB: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    // timeOfBirth: { //New Field
    //   type: DataTypes.TIME, 
    //   allowNull: true, 
    // },
    complexion: {
      type: DataTypes.ENUM("fair", "wheatish", "dusky", "dark"),
      allowNull: true,
    },
    // height: { // New Field
    //   type: DataTypes.STRING(10),
    //   allowNull: true,
    // },
    occupation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    income: {
      type: DataTypes.ENUM("0-5L", "5-10L", "10-20L", "20-50L", "50L+"),
      allowNull: true,
    },
    education: {
      type: DataTypes.ENUM(
        "Matriculation",
        "Higher-Secondary",
        "Graduate",
        "Post-Graduate",
        "PhD",
      ),
      allowNull: false,
    },
    fathers_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    fathers_occupation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mothers_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mothers_occupation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    no_of_siblings: {
      type: DataTypes.ENUM("0", "1", "2", "3", "4", "5", "5+"),
      allowNull: true,
    },
    contact_person: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contact_number: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^[6-9]\d{9}$/,
      },
    },
    contact_email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    residential_address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    image_url: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isUrl: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

export default profiles;

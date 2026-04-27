const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    animal_id: String,
    name: String,
    outcome_type: String,
    outcome_subtype: String,
    animal_type: String,
    sex_upon_outcome: String,
    age_upon_outcome: String,
    breed: String,
    color: String,
    monthyear: String,
    datetime: Date,
    date_of_birth: Date,
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

module.exports = mongoose.model("Animal", animalSchema);
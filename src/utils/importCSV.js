const fs = require("fs");
const csv = require("csv-parser");
const connectDB = require("../config/db");
const Animal = require("../models/animals.model");
require("dotenv").config();

async function importCSV(filePath) {
  await connectDB();
  console.log("Database connected");

  const records = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (row) => {
      records.push({
        animal_id: row["Animal ID"] || null,
        name: row["Name"] || null,
        date_of_birth: row["Date of Birth"] ? new Date(row["Date of Birth"]) : null,
        datetime: row["DateTime"] ? new Date(row["DateTime"]) : null,
        monthyear: row["MonthYear"] || null,
        outcome_type: row["Outcome Type"] || null,
        outcome_subtype: row["Outcome Subtype"] || null,
        animal_type: row["Animal Type"] || null,
        sex_upon_outcome: row["Sex upon Outcome"] || null,
        age_upon_outcome: row["Age upon Outcome"] || null,
        breed: row["Breed"] || null,
        color: row["Color"] || null,
      });
    })
    .on("end", async () => {
      console.log(`${records.length} rows read, writing to database...`);
      // Bulk insert in batches of 5000 to avoid memory issues
      const batchSize = 5000;
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        await Animal.insertMany(batch, { ordered: false });
        console.log(`Inserted batch ${Math.floor(i / batchSize) + 1} (${Math.min(i + batchSize, records.length)}/${records.length})`);
      }
      console.log("Import complete!");
      process.exit(0);
    });
}

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node src/utils/importCSV.js <path-to-csv-file>");
  process.exit(1);
}

importCSV(filePath);

const mongoose = require("mongoose");
const Animal = require("../models/animals.model");
const redisClient = require("../config/redis");

const PAGE_SIZE = 20;

exports.getAll = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || PAGE_SIZE, PAGE_SIZE);
    const offset = (page - 1) * limit;

    const { animal_type, outcome_type, breed } = req.query;
    const query = {};
    if (animal_type) query.animal_type = animal_type;
    if (outcome_type) query.outcome_type = outcome_type;
    if (breed) query.breed = { $regex: breed, $options: "i" };

    const [count, rows] = await Promise.all([
      Animal.countDocuments(query),
      Animal.find(query).sort({ _id: 1 }).skip(offset).limit(limit),
    ]);

    res.json({
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      limit,
      data: rows,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const animal = await Animal.findById(req.params.id);
    if (!animal) return res.status(404).json({ message: "Animal not found" });
    res.json(animal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const animal = await Animal.create(req.body);
    const keys = await redisClient.keys("cache:/animals*");
    if (keys.length) await redisClient.del(keys);
    res.status(201).json(animal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const animal = await Animal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!animal) return res.status(404).json({ message: "Animal not found" });
    const keys = await redisClient.keys("cache:/animals*");
    if (keys.length) await redisClient.del(keys);
    res.json(animal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const animal = await Animal.findByIdAndDelete(req.params.id);
    if (!animal) return res.status(404).json({ message: "Animal not found" });
    const keys = await redisClient.keys("cache:/animals*");
    if (keys.length) await redisClient.del(keys);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
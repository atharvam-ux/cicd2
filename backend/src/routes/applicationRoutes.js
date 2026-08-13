const express = require("express");
const Application = require("../models/Application");
const Deployment = require("../models/Deployment");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// @route   POST /api/applications
router.post("/", async (req, res) => {
  try {
    const { name, description, repoUrl, environment, department } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Application name is required" });
    }

    const application = await Application.create({
      name,
      description,
      repoUrl,
      environment,
      department: department || req.user.department,
      owner: req.user._id,
    });

    return res.status(201).json(application);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create application", error: error.message });
  }
});

// @route   GET /api/applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .populate("owner", "name email department");

    return res.status(200).json(applications);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch applications", error: error.message });
  }
});

// @route   GET /api/applications/:id
router.get("/:id", async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, owner: req.user._id }).populate(
      "owner",
      "name email department"
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    return res.status(200).json(application);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch application", error: error.message });
  }
});

// @route   PUT /api/applications/:id
router.put("/:id", async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, owner: req.user._id });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const { name, description, repoUrl, environment, deploymentStatus, department } = req.body;

    if (name !== undefined) application.name = name;
    if (description !== undefined) application.description = description;
    if (repoUrl !== undefined) application.repoUrl = repoUrl;
    if (environment !== undefined) application.environment = environment;
    if (deploymentStatus !== undefined) application.deploymentStatus = deploymentStatus;
    if (department !== undefined) application.department = department;

    await application.save();

    return res.status(200).json(application);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update application", error: error.message });
  }
});

// @route   DELETE /api/applications/:id
router.delete("/:id", async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, owner: req.user._id });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    await Deployment.deleteMany({ application: application._id });
    await application.deleteOne();

    return res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete application", error: error.message });
  }
});

module.exports = router;

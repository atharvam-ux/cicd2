const express = require("express");
const Application = require("../models/Application");
const Deployment = require("../models/Deployment");
const { protect } = require("../middleware/auth");
const { runPipeline } = require("../utils/pipeline");

const router = express.Router();

router.use(protect);

// @route   POST /api/deployments/:applicationId/trigger
// @desc    Trigger a simulated build -> test -> deploy pipeline run
router.post("/:applicationId/trigger", async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.applicationId,
      owner: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.deploymentStatus = "in_progress";
    await application.save();

    const result = await runPipeline(application.name);

    const deployment = await Deployment.create({
      application: application._id,
      triggeredBy: req.user._id,
      status: result.status,
      stages: result.stages,
      logs: result.logs,
      startedAt: new Date(),
      finishedAt: new Date(),
    });

    application.deploymentStatus = result.status === "success" ? "success" : "failed";
    await application.save();

    return res.status(201).json(deployment);
  } catch (error) {
    return res.status(500).json({ message: "Failed to trigger deployment", error: error.message });
  }
});

// @route   GET /api/deployments/:applicationId
// @desc    Get all deployments for a specific application
router.get("/:applicationId", async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.applicationId,
      owner: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const deployments = await Deployment.find({ application: application._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json(deployments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch deployments", error: error.message });
  }
});

// @route   GET /api/deployments/history/all
// @desc    Get recent deployment history across all of the user's applications
router.get("/history/all", async (req, res) => {
  try {
    const applications = await Application.find({ owner: req.user._id }).select("_id");
    const applicationIds = applications.map((app) => app._id);

    const deployments = await Deployment.find({ application: { $in: applicationIds } })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("application", "name environment");

    return res.status(200).json(deployments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch deployment history", error: error.message });
  }
});

// @route   GET /api/deployments/stats/dashboard
// @desc    Aggregate dashboard statistics for the logged-in user
router.get("/stats/dashboard", async (req, res) => {
  try {
    const applications = await Application.find({ owner: req.user._id }).select("_id");
    const applicationIds = applications.map((app) => app._id);

    const totalDeployments = await Deployment.countDocuments({ application: { $in: applicationIds } });
    const successfulDeployments = await Deployment.countDocuments({
      application: { $in: applicationIds },
      status: "success",
    });
    const failedDeployments = await Deployment.countDocuments({
      application: { $in: applicationIds },
      status: "failed",
    });

    const recentDeployments = await Deployment.find({ application: { $in: applicationIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("application", "name environment");

    return res.status(200).json({
      totalApplications: applicationIds.length,
      totalDeployments,
      successfulDeployments,
      failedDeployments,
      successRate:
        totalDeployments > 0 ? Math.round((successfulDeployments / totalDeployments) * 100) : 0,
      recentDeployments,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch dashboard stats", error: error.message });
  }
});

module.exports = router;

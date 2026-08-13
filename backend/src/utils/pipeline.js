/**
 * Simulates a simple 3-stage CI/CD pipeline: build -> test -> deploy.
 * Each stage has a randomized short duration and a randomized success
 * probability so the dashboard has realistic mixed data to show.
 * A failure in any stage stops the pipeline (subsequent stages are skipped).
 */

const randomDuration = (minMs, maxMs) =>
  Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;

const runStage = async (stageName, successProbability) => {
  const durationMs = randomDuration(300, 1200);
  await new Promise((resolve) => setTimeout(resolve, 50)); // simulate async work without slowing tests down

  const succeeded = Math.random() < successProbability;

  return {
    stage: stageName,
    status: succeeded ? "success" : "failed",
    message: succeeded
      ? `${stageName} stage completed successfully`
      : `${stageName} stage failed - check logs for details`,
    durationMs,
  };
};

const runPipeline = async (applicationName) => {
  const stages = [];
  const logs = [];

  logs.push({ message: `Pipeline started for application "${applicationName}"` });

  // Build stage - high success rate
  const buildResult = await runStage("build", 0.9);
  stages.push(buildResult);
  logs.push({ message: `[BUILD] ${buildResult.message} (${buildResult.durationMs}ms)` });

  if (buildResult.status === "failed") {
    logs.push({ message: "Pipeline aborted after build stage failure" });
    return { status: "failed", stages, logs };
  }

  // Test stage - moderate success rate
  const testResult = await runStage("test", 0.85);
  stages.push(testResult);
  logs.push({ message: `[TEST] ${testResult.message} (${testResult.durationMs}ms)` });

  if (testResult.status === "failed") {
    logs.push({ message: "Pipeline aborted after test stage failure" });
    return { status: "failed", stages, logs };
  }

  // Deploy stage - high success rate
  const deployResult = await runStage("deploy", 0.9);
  stages.push(deployResult);
  logs.push({ message: `[DEPLOY] ${deployResult.message} (${deployResult.durationMs}ms)` });

  const overallStatus = deployResult.status === "success" ? "success" : "failed";
  logs.push({ message: `Pipeline finished with status: ${overallStatus}` });

  return { status: overallStatus, stages, logs };
};

module.exports = { runPipeline };

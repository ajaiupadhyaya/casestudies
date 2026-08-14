import { existsSync } from "fs";
import { join } from "path";
import { spawn } from "child_process";
import { NextResponse } from "next/server";
import { runRequestSchema } from "@/lib/stat-arb/run-schema";
import type { PipelineParams } from "@/lib/stat-arb/types";

function projectRoot(): string {
  return process.cwd();
}

function getPythonBin(): string {
  if (process.env.STAT_ARB_PYTHON) return process.env.STAT_ARB_PYTHON;
  const venvPython = join(projectRoot(), ".venv-mm", "bin", "python");
  if (existsSync(venvPython)) return venvPython;
  return process.env.PYTHON_PATH ?? "python3";
}

function getPythonCwd(): string {
  return process.env.STAT_ARB_PYTHON_CWD ?? join(projectRoot(), "python");
}

async function runPythonPipeline(params: PipelineParams) {
  return new Promise<string>((resolve, reject) => {
    const proc = spawn(
      getPythonBin(),
      ["-m", "stat_arb.run_batch", "--json", "--params", JSON.stringify(params)],
      { cwd: getPythonCwd(), env: { ...process.env, PYTHONPATH: getPythonCwd() } }
    );
    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    proc.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    proc.on("close", (code) => {
      if (code !== 0) reject(new Error(stderr || `Python exited ${code}`));
      else resolve(stdout.trim());
    });
    proc.on("error", reject);
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = runRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const stdout = await runPythonPipeline(parsed.data.params as PipelineParams);
    const lastLine = stdout.split("\n").filter(Boolean).pop() ?? stdout;
    const result = JSON.parse(lastLine);
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    const hint =
      "Run: npm run setup:python && npm run data:stat-arb";
    return NextResponse.json({ error: message, hint }, { status: 500 });
  }
}

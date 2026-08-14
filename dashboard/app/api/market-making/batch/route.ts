import { existsSync } from "fs";
import { join } from "path";
import { spawn } from "child_process";
import { NextResponse } from "next/server";
import { batchRequestSchema } from "@/lib/market-making/batch-schema";
import type { SimParams } from "@/lib/market-making/sim/types";

function projectRoot(): string {
  return /* turbopackIgnore: true */ process.cwd();
}

function getPythonBin(): string {
  if (process.env.MM_PYTHON) return process.env.MM_PYTHON;

  const venvPython = join(projectRoot(), ".venv-mm", "bin", "python");
  if (existsSync(venvPython)) return venvPython;

  return process.env.PYTHON_PATH ?? "python3";
}

function getPythonCwd(): string {
  return process.env.MM_PYTHON_CWD ?? join(projectRoot(), "python");
}

async function runPythonBatch(params: SimParams, nSessions: number) {
  return new Promise<string>((resolve, reject) => {
    const proc = spawn(
      getPythonBin(),
      [
        "-m",
        "market_making.batch",
        "--json",
        "--params",
        JSON.stringify(params),
        "--n",
        String(nSessions),
      ],
      {
        cwd: getPythonCwd(),
        env: { ...process.env, PYTHONPATH: getPythonCwd() },
      }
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
    const parsed = batchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { params, nSessions } = parsed.data;

    try {
      const stdout = await runPythonBatch(params as SimParams, nSessions);
      const lastLine = stdout.split("\n").filter(Boolean).pop() ?? stdout;
      const result = JSON.parse(lastLine);
      return NextResponse.json(result);
    } catch (pyErr) {
      const hint =
        "Install Python deps: python3 -m venv .venv-mm && .venv-mm/bin/pip install -r python/requirements.txt";
      console.warn(
        "[market-making] Python batch unavailable, using TypeScript engine.",
        pyErr instanceof Error ? pyErr.message.split("\n")[0] : pyErr,
        `\n→ ${hint}`
      );
      const { runBatch } = await import("@/lib/market-making/sim/metrics");
      const result = runBatch(params as SimParams, nSessions, "typescript");
      return NextResponse.json(result);
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

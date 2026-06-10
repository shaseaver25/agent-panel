"""
TinyFish web automation wrapper.
Sends a goal + URL to TinyFish, streams the SSE response,
and returns the final result dict.

Usage:
    from tools.tinyfish import run

    result = run(
        url="https://news.ycombinator.com/jobs",
        goal="Extract the first 15 job postings as JSON with keys: title, url, posted."
    )
    print(result)  # dict from the COMPLETE event's 'result' field

Requires:
    pip install httpx
    export TINYFISH_API_KEY="sk-tinyfish-..."
"""

import json
import os
from typing import Any, Callable

import httpx

TINYFISH_API_URL = "https://agent.tinyfish.ai/v1/automation/run-sse"


def run(
    url: str,
    goal: str,
    api_key: str | None = None,
    on_progress: Callable[[str], None] | None = None,
    timeout: int = 300,
) -> dict[str, Any]:
    """
    Run a TinyFish automation and return the result.

    Args:
        url:         The page URL for TinyFish to operate on.
        goal:        Natural language instruction of what to extract/do.
        api_key:     TinyFish API key. Falls back to TINYFISH_API_KEY env var.
        on_progress: Optional callback called with each PROGRESS purpose string.
        timeout:     Seconds to wait for completion (default 5 min).

    Returns:
        The 'result' dict from the COMPLETE event.

    Raises:
        ValueError:  If auth fails or API returns an error.
        TimeoutError: If the job doesn't complete within `timeout` seconds.
        RuntimeError: If the job ends without a COMPLETE event.
    """
    key = api_key or os.environ.get("TINYFISH_API_KEY")
    if not key:
        raise ValueError("No TinyFish API key — set TINYFISH_API_KEY or pass api_key=")

    headers = {
        "X-API-Key": key,
        "Content-Type": "application/json",
        "Accept": "text/event-stream",
    }
    payload = {"url": url, "goal": goal}

    with httpx.Client(timeout=timeout) as client:
        with client.stream("POST", TINYFISH_API_URL, headers=headers, json=payload) as resp:
            if resp.status_code == 401:
                raise ValueError("TinyFish auth failed — check your API key")
            if resp.status_code != 200:
                raise ValueError(f"TinyFish error {resp.status_code}: {resp.text}")

            for line in resp.iter_lines():
                if not line.startswith("data:"):
                    continue

                raw = line[len("data:"):].strip()
                if not raw:
                    continue

                try:
                    event = json.loads(raw)
                except json.JSONDecodeError:
                    continue

                event_type = event.get("type")

                if event_type == "PROGRESS" and on_progress:
                    on_progress(event.get("purpose", ""))

                elif event_type == "COMPLETE":
                    status = event.get("status")
                    if status != "COMPLETED":
                        raise RuntimeError(f"TinyFish job ended with status: {status}")
                    return event.get("result", {})

                elif event_type == "STARTED":
                    pass  # run_id available here if you need it: event["run_id"]

                elif event_type == "HEARTBEAT":
                    pass  # keepalive, nothing to do

    raise RuntimeError("TinyFish stream ended without a COMPLETE event")


# ── Quick smoke test ──────────────────────────────────────────────────────────
if __name__ == "__main__":
    def log_progress(purpose: str) -> None:
        print(f"  → {purpose}")

    print("Running TinyFish smoke test on Hacker News Jobs...\n")

    result = run(
        url="https://news.ycombinator.com/jobs",
        goal=(
            "Extract the first 5 job postings. For each, get the full title text, "
            "the URL it links to, and the posting date. "
            "Return as JSON array with keys: title, url, posted."
        ),
        on_progress=log_progress,
    )

    print("\nResult:")
    print(json.dumps(result, indent=2))

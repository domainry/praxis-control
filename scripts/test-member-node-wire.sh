#!/bin/sh
# Runs the signed member exchange against the sibling Rust Node test binary.
# For a Linux guest, set PRAXIS_MEMBER_NODE_TEST to a launcher and
# PRAXIS_MEMBER_WIRE_HOST to the host's guest-reachable interface address.
set -eu
cd "$(dirname "$0")/.."
export GOWORK=off
if [ -z "${PRAXIS_MEMBER_NODE_TEST:-}" ]; then
  artifacts=$(mktemp)
  trap 'rm -f "$artifacts"' EXIT
  (cd ../praxis-node && cargo test --locked --no-run --bin praxis-node --message-format=json-render-diagnostics) >"$artifacts"
  PRAXIS_MEMBER_NODE_TEST=$(python3 - "$artifacts" <<'PY'
import json, sys
with open(sys.argv[1]) as f:
    binary, = [a["executable"] for a in map(json.loads, f)
               if a.get("executable") and a["target"]["name"] == "praxis-node" and a["profile"]["test"]]
print(binary)
PY
)
  export PRAXIS_MEMBER_NODE_TEST
fi
test -x "$PRAXIS_MEMBER_NODE_TEST"
cd backend
go test -count=1 -v ./internal/composition/runtimeconnections -run '^TestMember'

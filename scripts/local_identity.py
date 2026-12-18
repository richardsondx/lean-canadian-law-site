"""Read the host account once for a single-user loopback preview. No tokens in the client."""
import json
import re
import subprocess


def host_account():
    try:
        raw = subprocess.check_output(
            ["gh", "api", "--hostname", "github.com", "user", "--jq", "{id,login}"],
            timeout=10, stderr=subprocess.DEVNULL,
        )
        account = json.loads(raw)
        login, uid = account["login"], account["id"]
        if type(uid) is int and uid > 0 and re.fullmatch("[a-zA-Z0-9-]{1,39}", login):
            return dict(id=uid, login=login, avatar=f"https://avatars.githubusercontent.com/u/{uid}?v=4")
    except (OSError, subprocess.SubprocessError, ValueError, TypeError, KeyError):
        pass
    return None

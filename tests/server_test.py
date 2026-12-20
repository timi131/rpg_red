"""Run after tests/model.cjs, with server running on localhost:8080."""
import json
import urllib.request
import urllib.error
from pathlib import Path
base = "http://127.0.0.1:8080/api/"
def call(path, body=None, token=None):
    req = urllib.request.Request(base + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json", **({"Authorization": "Bearer " + token} if token else {})})
    try:
        with urllib.request.urlopen(req, timeout=5) as res:
            return res.status, json.load(res)
    except urllib.error.HTTPError as e:
        return e.code, json.load(e)
save = json.loads(Path("/tmp/georgrand-snapshot.json").read_text())
status, room = call("rooms", {"save": save})
assert status == 201, (status, room)
path = "rooms/" + room["room"]
assert call(path)[0] == 404
assert call(path, token=room["invite"])[1]["seat"] == 1
assert call(path, {"rev": 0, "save": save}, room["invite"])[0] == 409
save["state"].update(save["state"]["seats"][1])
save["state"]["seat"] = 1
assert call(path, {"rev": 0, "save": save}, room["token"])[0] == 200
assert call(path, {"rev": 0, "save": save}, room["token"])[0] == 409
assert call(path, token=room["invite"])[1]["rev"] == 1
save["state"].update(save["state"]["seats"][0])
save["state"]["seat"] = 0
assert call(path, {"rev": 1, "save": save}, room["invite"])[0] == 200
assert call(path, token=room["token"])[1]["turn"] == 0
save["map"]["name"] = "<img onerror=alert(1)>"
assert call("rooms", {"save": save})[0] == 400
print("PASS create, private invite, turn enforcement, stale revision, snapshot validation")

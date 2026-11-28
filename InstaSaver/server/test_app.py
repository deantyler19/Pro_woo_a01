import pytest
from app import validate_instagram_url, _pick_video

OK = [
    "https://www.instagram.com/reel/Cabc123_-x/?igsh=abc",
    "https://instagram.com/p/Cabc123/",
    "https://www.instagram.com/someuser/reel/Cabc123/",
    "http://m.instagram.com/tv/Cabc123",
]
BAD = [
    "https://evil.com/reel/abc/",
    "https://www.instagram.com.evil.com/reel/abc/",
    "https://www.instagram.com/stories/user/123/",
    "file:///etc/passwd",
    "http://169.254.169.254/",
    "https://www.instagram.com/reel/abc/../../x",
]

@pytest.mark.parametrize("u", OK)
def test_ok(u):
    assert validate_instagram_url(u).startswith("https://www.instagram.com/")

@pytest.mark.parametrize("u", BAD)
def test_bad(u):
    with pytest.raises(ValueError):
        validate_instagram_url(u)

def test_pick_video_prefers_highest_mp4_with_audio():
    info = {"formats": [
        {"url": "a", "vcodec": "avc1", "acodec": "aac", "ext": "mp4", "height": 480},
        {"url": "b", "vcodec": "avc1", "acodec": "aac", "ext": "mp4", "height": 1080},
        {"url": "c", "vcodec": "avc1", "acodec": "none", "ext": "mp4", "height": 2160},
    ]}
    assert _pick_video(info)["url"] == "b"

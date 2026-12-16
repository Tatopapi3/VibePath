// Python side of the Game Lab. This shim gives Python games the SAME API as JavaScript games, in snake_case.
// The host (worker) provides a global `_vp` (the JS engine's api + game + mouse + fail + setHook). The shim is plain
// Python so tests can run it under real python3 with a fake `_vp`.

export const LAB_PY_SHIM = `
import sys, math, random as _random

try:
    from pyodide.ffi import create_proxy as _keep
except ImportError:
    def _keep(f):
        return f

class _TooLong(Exception):
    pass

_budget = [0, 0]
def _trace(frame, event, arg):
    _budget[0] += 1
    if _budget[0] > _budget[1]:
        raise _TooLong("ran for too long - is there a loop that never ends?")
    return _trace

def clear(color=None):
    _vp.clear(color)

def rect(x, y, w, h, color="#ffffff"):
    _vp.rect(x, y, w, h, color)

def circle(x, y, r, color="#ffffff"):
    _vp.circle(x, y, r, color)

def line(x1, y1, x2, y2, color="#ffffff", width=2):
    _vp.line(x1, y1, x2, y2, color, width)

def text(s, x, y, color="#ffffff", size=16, align="left"):
    _vp.text(str(s), x, y, color, size, align)

def sprite(name, x, y, size=32, flip=False):
    _vp.sprite(str(name), x, y, size, bool(flip))

def emoji(ch, x, y, size=32):
    _vp.emoji(str(ch), x, y, size)

def pixels(rows, palette, x, y, size=32, flip=False):
    import json
    _vp.pixelsText(chr(10).join([str(r) for r in rows]), json.dumps(dict(palette)), x, y, size, bool(flip))

def key_down(key):
    return bool(_vp.keyDown(str(key)))

def key_pressed(key):
    return bool(_vp.keyPressed(str(key)))

def _g(o, k, d=0):
    if isinstance(o, dict):
        return o.get(k, d)
    return getattr(o, k, d)

def overlap(x1, y1, w1, h1, x2, y2, w2, h2):
    return x1 < x2 + w2 and x1 + w1 > x2 and y1 < y2 + h2 and y1 + h1 > y2

def hit(a, b):
    if a is None or b is None:
        return False
    return overlap(_g(a, "x"), _g(a, "y"), _g(a, "w", _g(a, "width")), _g(a, "h", _g(a, "height")),
                   _g(b, "x"), _g(b, "y"), _g(b, "w", _g(b, "width")), _g(b, "h", _g(b, "height")))

def distance(x1, y1, x2, y2):
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)

def rand(a, b=None):
    if b is None:
        a, b = 0, a
    return _random.uniform(a, b)

def rand_int(a, b=None):
    if b is None:
        a, b = 0, a
    return _random.randint(int(a), int(b))

def choice(items):
    items = list(items)
    return _random.choice(items) if items else None

def clamp(v, lo, hi):
    return max(lo, min(hi, v))

def sound(name):
    _vp.sound(str(name))

def beep(pitch=440, ms=150):
    _vp.beep(pitch, ms)

class _Game:
    def __getattr__(self, k):
        return getattr(_vp.game, k)
    def __setattr__(self, k, v):
        setattr(_vp.game, k, v)
    def lose(self, msg=""):
        _vp.game.lose(msg)
    def win(self, msg=""):
        _vp.game.win(msg)
    def restart(self):
        _vp.game.restart()

class _Mouse:
    x = property(lambda self: _vp.mouse.x)
    y = property(lambda self: _vp.mouse.y)
    down = property(lambda self: bool(_vp.mouse.down))
    pressed = property(lambda self: bool(_vp.mouse.pressed))

game = _Game()
mouse = _Mouse()
width = 480
height = 320

_EXPORTS = {n: globals()[n] for n in (
    "clear rect circle line text sprite emoji pixels key_down key_pressed overlap hit distance rand rand_int choice clamp "
    "sound beep game mouse width height").split()}

def _describe(e):
    line = None
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == "<your code>":
            line = tb.tb_lineno
        tb = tb.tb_next
    if isinstance(e, _TooLong):
        return "Your code " + str(e), line
    return type(e).__name__ + ": " + str(e), line

def _wrap(name, fn, limit):
    def run():
        _budget[0] = 0
        _budget[1] = limit
        sys.settrace(_trace)
        try:
            fn()
        except BaseException as e:
            sys.settrace(None)
            msg, ln = _describe(e)
            if isinstance(e, _TooLong):
                msg = "Your " + name + "() " + str(e)
            _vp.fail(msg, ln)
        finally:
            sys.settrace(None)
    return run

def _vp_load(src):
    """Runs the player's program; returns True if it loaded. Registers setup/update/draw with the engine."""
    ns = dict(_EXPORTS)
    ns["__name__"] = "__main__"
    try:
        code = compile(src, "<your code>", "exec")
    except SyntaxError as e:
        _vp.fail("SyntaxError: " + str(e.msg or "invalid syntax"), e.lineno)
        return False
    _budget[0] = 0
    _budget[1] = 600000
    sys.settrace(_trace)
    try:
        exec(code, ns)
    except BaseException as e:
        sys.settrace(None)
        msg, ln = _describe(e)
        if isinstance(e, _TooLong):
            msg = "Your program " + str(e)
        _vp.fail(msg, ln)
        return False
    finally:
        sys.settrace(None)
    for name in ("setup", "update", "draw"):
        fn = ns.get(name)
        if callable(fn):
            _vp.setHook(name, _keep(_wrap(name, fn, 300000)))  # keep the callback alive for the engine
    return True
`;

from dataclasses import dataclass
from math import isfinite


@dataclass(frozen=True)
class Step:
    left: int
    right: int
    duration_ms: int


def plan(left, right, variant):
    # AD5 and AD6, respectively. The original code prioritizes the turn
    # command of (-speed, +speed) when both inputs are high.
    if (left, right) == (0, 0):
        return ()
    if (left, right) not in ((0, 1), (1, 0), (1, 1)):
        raise ValueError('expected binary inputs')
    back, hold, turn, span = {
        'base': (-1023, 150, 800, 170),
        'pi': (-600, 200, 850, 150),
    }[variant]
    if right:
        turn = -turn
    return Step(back, back, hold), Step(turn, -turn, span)


def sample(steps, elapsed_ms):
    # 作品集整理阶段新增。坏时间戳不能被解释为动作正常结束。
    if (type(elapsed_ms) not in (int, float) or elapsed_ms < 0
            or (type(elapsed_ms) is float and not isfinite(elapsed_ms))):
        raise ValueError('expected finite nonnegative time in milliseconds')
    for step in steps:
        if elapsed_ms < step.duration_ms:
            return step.left, step.right
        elapsed_ms -= step.duration_ms
    return 0, 0

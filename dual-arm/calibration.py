from math import hypot, isfinite


def fit(points):
    # Three (x, y, u, v) pairs define an affine mapping on a fixed plane.
    (x, y, u, v), (x1, y1, u1, v1), (x2, y2, u2, v2) = points
    if not all(map(isfinite, (x, y, u, v, x1, y1, u1, v1, x2, y2, u2, v2))):
        raise ValueError('nonfinite reference')
    ax, ay, bx, by = x1-x, y1-y, x2-x, y2-y
    det = ax*by - ay*bx
    # Use the longest edge to make the degeneracy check independent of units
    # and vertex order. |det| / L**2 is the minimum altitude divided by L.
    edge = max(hypot(ax, ay), hypot(bx, by), hypot(x2-x1, y2-y1))
    if (not isfinite(det) or not isfinite(edge) or not edge
            or abs(det) / edge / edge < 1e-9):
        raise ValueError('degenerate reference triangle')

    def project(px, py):
        if not isfinite(px) or not isfinite(py):
            raise ValueError('nonfinite pixel')
        dx, dy = px-x, py-y
        a, b = (dx*by-dy*bx)/det, (ax*dy-ay*dx)/det
        # 作品集整理阶段新增。有限的输入也可能使差值或乘积溢出。
        if not all(map(isfinite, (a, b, 1-a-b))):
            raise ValueError('nonfinite interpolation weights')
        if min(a, b, 1-a-b) < -1e-9:
            raise ValueError('outside calibrated triangle')
        target = u+a*(u1-u)+b*(u2-u), v+a*(v1-v)+b*(v2-v)
        if not all(map(isfinite, target)):
            raise ValueError('nonfinite mapped position')
        return target
    return project

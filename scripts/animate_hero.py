# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.5.5", "pillow==12.2.0"]
# ///
"""Render the hero's hair-tip loop from the original artwork."""
from math import sin, tau
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ART = Path(__file__).resolve().parents[1] / 'art'
SIZE = (840, 360)
PORTRAIT_WIDTH = 435
FACE_AXIS = 305  # Visual axis of the head, in source pixels.
# Hair-tip regions: (center x/y, radii x/y, displacement x/y), in source pixels.
LOCS = ((626, 67, 47, 43, 9, 6), (602, 145, 59, 45, 12, 8),
        (601, 233, 66, 48, 11, 7), (532, 301, 55, 52, 10, 7),
        (78, 503, 36, 74, 10, 6), (168, 552, 31, 57, 11, 6))


def composite(source):
    """Center the undistorted portrait over a softened full-width plate."""
    bg = ImageOps.fit(source, SIZE, Image.Resampling.LANCZOS, centering=(.5, .29))
    bg = Image.blend(bg.filter(ImageFilter.GaussianBlur(41)), Image.new('RGB', SIZE, '#08171e'), .66)
    width, height = source.size
    portrait_size = (PORTRAIT_WIDTH, round(height*PORTRAIT_WIDTH/width))
    x0 = round(SIZE[0]/2-FACE_AXIS*PORTRAIT_WIDTH/width)
    edge = np.minimum(np.arange(PORTRAIT_WIDTH), np.arange(PORTRAIT_WIDTH)[::-1])
    feather = np.minimum(1, edge/85)
    feather = np.rint(255*feather**2*(3-2*feather)).astype(np.uint8)
    mask = Image.fromarray(np.tile(feather, (portrait_size[1], 1)))

    def frame(image):
        result = bg.copy()
        result.paste(image.resize(portrait_size, Image.Resampling.LANCZOS), (x0, -32), mask)
        return result

    return frame


def main():
    with Image.open(ART / 'hero-scene.jpg') as image:
        source = ImageOps.exif_transpose(image).convert('RGB')
    if source.size != (720, 888):
        raise ValueError('Recalibrate the loc anchors for a different source image.')
    src = np.asarray(source)
    height, width = src.shape[:2]
    y, x = np.mgrid[:height, :width].astype(np.float32)
    weights = [np.maximum(0, 1-((x-cx)/rx)**2-((y-cy)/ry)**2)**2
               for cx, cy, rx, ry, _, _ in LOCS]
    # Protect the eye, nose, and mouth on the left side of the profile.
    assert not any(weight[290:492, 149:297].any() for weight in weights)
    compose = composite(source)
    duration = 100  # ms per frame, repeated over the six-second wind cycle.
    frames = []
    for index in range(60):
        angle = tau * index / 60
        dx, dy = np.zeros_like(x), np.zeros_like(y)
        for i, (weight, (_, _, _, _, ax, ay)) in enumerate(zip(weights, LOCS)):
            dx += weight * ax * sin(angle + .44*i)
            dy += weight * ay * sin(angle + .44*i + .8)
        sx = np.clip(x - dx, 0, width-1)
        sy = np.clip(y - dy, 0, height-1)
        lx, ly = sx.astype(np.intp), sy.astype(np.intp)
        rx, ry = np.minimum(lx+1, width-1), np.minimum(ly+1, height-1)
        fx, fy = (sx-lx)[..., None], (sy-ly)[..., None]
        upper = src[ly, lx]*(1-fx) + src[ly, rx]*fx
        lower = src[ry, lx]*(1-fx) + src[ry, rx]*fx
        moved = Image.fromarray(np.rint(upper*(1-fy) + lower*fy).astype(np.uint8))
        frames.append(compose(moved))
    frames[0].save(ART / 'hero-motion.webp', save_all=True, append_images=frames[1:],
                   loop=0, duration=duration, quality=83, method=5, kmin=16, kmax=30)
    frames[0].save(ART / 'hero-still.webp', quality=87, method=5)
    print('840 × 360: 60 motion frames, six-second loop, and matched static fallback.')


if __name__ == '__main__':
    main()

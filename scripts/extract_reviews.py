"""
Automated Testimonial & Portrait Extractor for Eye Contact Optical Clinic
Inspects the 3 Facebook review graphics in raw_reviews/, detects the inner
customer photo boundary (excluding the 'REVIEW' header, clinic logo, gold
name bar, and white card borders), centers cleanly on each reviewer's face,
saves portraits to public/images/reviews/reviewer_{1..3}.jpg, and writes
verbatim testimonial metadata to src/data/reviews.json.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image


ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_REVIEWS_DIR = ROOT_DIR / "raw_reviews"
OUTPUT_IMAGES_DIR = ROOT_DIR / "public" / "images" / "reviews"
OUTPUT_JSON_PATH = ROOT_DIR / "src" / "data" / "reviews.json"

REVIEW_MANIFEST = [
    {
        "id": "review-1",
        "source_file": "486278083_677126574836953_4185379883217787376_n.jpg",
        "output_file": "reviewer_1.jpg",
        "name": "Atty. Asherah Sedillo",
        "rating": 5,
        "source": "Verified Facebook Review",
        "face_vertical_bias": 0.04,  # Upper-frame focus so face & sunglasses are centered
        "quote": (
            "Dr. Neng has been taking care of my eyes' health for years! "
            "She is so patient, kind, wonderful and so helpful when it comes "
            "to choosing frames. I will never go anywhere else! Thank you, Doc! "
            "You're the BEST!"
        ),
    },
    {
        "id": "review-2",
        "source_file": "486758412_678978074651803_2441364492962544564_n.jpg",
        "output_file": "reviewer_2.jpg",
        "name": "Ms. Hanna Francesca Bonita",
        "rating": 5,
        "source": "Verified Facebook Review",
        "face_vertical_bias": 0.0,  # Top-aligned inside inner photo to preserve full brow & glasses frame
        "quote": (
            "Best eye care center. My entire family goes here and we always "
            "get the best experience each time we visit. They got a wide range "
            "of frames with the latest trends that can fit your style."
        ),
    },
    {
        "id": "review-3",
        "source_file": "487373247_678978517985092_2990334812063286137_n.jpg",
        "output_file": "reviewer_3.jpg",
        "name": "Ms. Maliksha Thomas",
        "rating": 5,
        "source": "Verified Facebook Review",
        "face_vertical_bias": 0.28,  # Centers face & eyeglasses cleanly below top wall unit
        "quote": (
            "Thank you so much Doc Neng! Thanks for the fantastic care you "
            "provide me. Your expertise and professionalism are truly "
            "exceptional. I highly recommend you to anyone seeking top-notch "
            "eye care!"
        ),
    },
]


def _color_distance(c1: tuple[int, int, int], c2: tuple[int, int, int]) -> int:
    return abs(c1[0] - c2[0]) + abs(c1[1] - c2[1]) + abs(c1[2] - c2[2])


def detect_inner_photo_box(img: Image.Image) -> tuple[int, int, int, int]:
    """
    Detects the exact inner customer photograph rectangle inside the 1080x1080
    Eye Contact Optical Facebook review template, stripping out the dark navy
    canvas, white rounded frame border, and gold nameplate bar.
    """
    rgb = img.convert("RGB")
    px = rgb.load()

    # Sample reference gold color from left card frame & bottom nameplate bar
    gold_left = px[60, 500]
    gold_bottom = px[250, 785]
    gold_right = px[460, 500]

    # 1. Top edge: scan downward from white top card border (y=260..320 at x=250)
    top = 280
    for y in range(260, 330):
        r, g, b = px[250, y]
        if not (r > 240 and g > 240 and b > 240):
            top = y
            break

    # 2. Bottom edge: scan upward from gold nameplate bar (y=785..700 at x=250)
    bottom = 771
    for y in range(785, 700, -1):
        if _color_distance(px[250, y], gold_bottom) > 35:
            bottom = y
            break

    # 3. Left edge: scan rightward from left gold border (x=60..130 at y=500)
    left = 83
    for x in range(60, 130):
        if _color_distance(px[x, 500], gold_left) > 35:
            left = x
            break

    # 4. Right edge: scan leftward from right gold border (x=460..390 at y=500)
    right = 434
    for x in range(460, 390, -1):
        if _color_distance(px[x, 500], gold_right) > 35:
            right = x
            break

    # Inset by 3px on all sides to remove JPEG anti-aliasing fringe
    inset = 3
    return (left + inset, top + inset, right - inset, bottom - inset)


def crop_face_square(
    img: Image.Image,
    inner_box: tuple[int, int, int, int],
    vertical_bias: float,
    target_size: int = 400,
) -> Image.Image:
    """
    Crops a 1:1 square strictly inside inner_box using vertical_bias (0.0 = top,
    1.0 = bottom) so the reviewer's face is cleanly centered with zero borders.
    """
    left, top, right, bottom = inner_box
    width = right - left
    height = bottom - top
    side = min(width, height)

    x0 = left + (width - side) // 2
    max_y_offset = max(0, height - side)
    y0 = top + int(round(max_y_offset * vertical_bias))

    square = img.crop((x0, y0, x0 + side, y0 + side)).convert("RGB")
    return square.resize((target_size, target_size), Image.Resampling.LANCZOS)


def main() -> None:
    OUTPUT_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)

    reviews_payload = []

    for item in REVIEW_MANIFEST:
        src_path = RAW_REVIEWS_DIR / item["source_file"]
        if not src_path.exists():
            raise FileNotFoundError(f"Missing review graphic: {src_path}")

        with Image.open(src_path) as im:
            inner_box = detect_inner_photo_box(im)
            portrait = crop_face_square(
                im,
                inner_box=inner_box,
                vertical_bias=item["face_vertical_bias"],
                target_size=400,
            )
            dest_path = OUTPUT_IMAGES_DIR / item["output_file"]
            portrait.save(dest_path, format="JPEG", quality=94, optimize=True)
            print(
                f"Extracted {item['name']} -> {dest_path.relative_to(ROOT_DIR)} "
                f"(detected inner photo box: {inner_box})"
            )

        reviews_payload.append(
            {
                "id": item["id"],
                "name": item["name"],
                "rating": item["rating"],
                "source": item["source"],
                "image": f"public/images/reviews/{item['output_file']}",
                "quote": item["quote"],
            }
        )

    OUTPUT_JSON_PATH.write_text(
        json.dumps(reviews_payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Saved {len(reviews_payload)} reviews to {OUTPUT_JSON_PATH.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    main()

# 3D anatomy models

The models in this folder are derived from **BodyParts3D** © The Database Center for Life Science (DBCLS),
licensed under Creative Commons Attribution-Share Alike 2.1 Japan (CC BY-SA 2.1 JP).
Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/ (release 4.0, is-a OBJ set).

Changes: parts grouped into six layers, re-oriented (Y up, metres), simplified with meshoptimizer and stored as
meshopt-compressed glTF (`tools/build-models.mjs`). These derived models are shared under the same licence.

## Nerves

The peripheral nerves, cranial nerves, spinal cord and sympathetic trunk in `nervous.glb` are derived from
**Z-Anatomy – The libre 3D atlas of anatomy**, licensed under CC BY-SA 4.0 (https://github.com/Z-Anatomy/Models-of-human-anatomy),
itself based on BodyParts3D. Changes: exported from Blender (`tools/zanat-export.py`), thickened for on-screen reading and warped onto
the BodyParts3D skeleton used here (`tools/zanat-align.py`). The brain in the same layer is BodyParts3D.

## Female body (female.glb)

Skin, pelvis (hip bones, sacrum, coccyx) and pelvic organs (uterus, cervix, uterine tubes, ovaries, urinary bladder) of the
female body come from the **Human Reference Atlas 3D Reference Object Library** (Visible Human Female, NIH / HuBMAP, release v1.2),
licensed under CC BY 4.0 (https://humanatlas.io/3d-reference-library). Changes: parts merged, scaled and fitted onto the
BodyParts3D body, the A-pose arms of the skin rotated down to the skeleton's arms (`tools/hra-align.py`), simplified and compressed.
All other structures in the female view are the BodyParts3D (male) ones.

# Blender scene: Orb Guardian

## Files

- `guardian-awakening-study.blend` — packed awakening artwork on a camera-facing plane, with an animated lens move toward the centered orb.
- `guardian_awakening_study.py` — Blender 5.3 scene generator for the awakening study.
- `guardian-awakening-start.png` and `guardian-awakening-portal.png` — start and end renders from that camera move.
- `guardian-realism-study.blend` — earlier realistic character artwork on a packed camera-facing plane.
- `guardian_realism_study.py` — generator for that earlier camera-plane study.
- `guardian-orb-blockout.blend` — original editable scene blockout with primitive forms and keyframes.
- `guardian_blockout.py` — generator for the blockout.

## Open and scrub

Open `guardian-awakening-study.blend` in Blender 5.3 and scrub frames 1–120. Frame 1 establishes the guardian in the black void; frame 60 approaches the orb; frame 120 fills the camera with its portal. The image is packed into the file, so the scene travels with its artwork. This is a 2.5D camera study using an image plane, not a sculpted 3D character.

## Regenerate

From the repository root in PowerShell:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_awakening_study.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_realism_study.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_blockout.py
```

# Blender scene: Orb Guardian

## Files

- guardian-realism-study.blend — photorealistic character artwork on a camera-facing plane, packed into the file, with an animated lens move toward the orb.
- guardian_realism_study.py — reproducible Blender 5.3 scene generator for the realistic artwork study.
- guardian-realism-start.png and guardian-realism-portal.png — start and end renders from that camera move.
- guardian-orb-blockout.blend — earlier editable scene blockout with primitive forms, lighting, and keyframes.
- guardian_blockout.py — reproducible scene generator for Blender 5.3.
- guardian-blockout.png and portal-entry.png — renders from the earlier primitive blockout.

## Open the scene

Open guardian-realism-study.blend in Blender 5.3 to review the realistic composition. The character is a packed image plane, not a modeled 3D character. Its 120-frame camera lens move zooms toward the orb. Open guardian-orb-blockout.blend to inspect the earlier primitive geometry study.

The timeline is 120 frames at 24 fps:

- Frame 1: full guardian composition in the void.
- Frame 60: camera moves closer to the orb.
- Frame 120: camera reaches the portal.

The realistic study's camera target and lens are keyframed. Scrub the timeline to inspect the approach. The photorealistic appearance comes from the packed artwork texture; the guardian itself is still a flat image plane. The separate blockout scene contains the primitive 3D pose study.

## Regenerate

From the repository root in PowerShell:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_blockout.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_realism_study.py
```

Each script saves its scene and renders next to itself.

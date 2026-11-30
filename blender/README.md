# Blender scene: Orb Guardian

## Files

- guardian-orb-blockout.blend — editable Blender scene with materials, lighting, camera, and keyframes.
- guardian_blockout.py — reproducible scene generator for Blender 5.3.
- guardian-blockout.png — rendered first-frame preview.
- portal-entry.png — frame 120, where the camera reaches and enters the orb.

## Open the scene

Open guardian-orb-blockout.blend in Blender 5.3. The timeline is 120 frames at 24 fps:

- Frame 1: full guardian composition in the void.
- Frame 60: camera moves closer to the orb.
- Frame 120: camera reaches the portal.

The camera and orb have keyframes. Scrub the timeline to inspect the approach. This is a blockout made from primitive forms and curves; the next modeling pass should refine the face, hands, hair masses, cloth silhouette, and orb surface.

## Regenerate

From the repository root in PowerShell:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python blender\guardian_blockout.py
```

The script saves the scene and preview next to itself.

import bpy, math, os
from mathutils import Vector

# Ethereal awakening 2.5D composition study. The character art is a camera-facing plane;
# Blender provides the animated lens/camera move toward the orb.
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
art_path = os.path.join(root, "public", "concepts", "guardian-awakening-void.png")
start_path = os.path.join(here, "guardian-awakening-start.png")
portal_path = os.path.join(here, "guardian-awakening-portal.png")
blend_path = os.path.join(here, "guardian-awakening-study.blend")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 1024
scene.render.resolution_y = 1536
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.world.use_nodes = True
world_bg = scene.world.node_tree.nodes.get("Background")
world_bg.inputs["Color"].default_value = (0, 0, 0, 1)
world_bg.inputs["Strength"].default_value = 0
scene.view_settings.view_transform = "Standard"
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 120

image = bpy.data.images.load(art_path, check_existing=True)
image.pack()

material = bpy.data.materials.new("Guardian artwork | emissive plate")
material.use_nodes = True
nodes = material.node_tree.nodes
nodes.clear()
output = nodes.new("ShaderNodeOutputMaterial")
emission = nodes.new("ShaderNodeEmission")
texture = nodes.new("ShaderNodeTexImage")
texture.image = image
texture.interpolation = "Linear"
material.node_tree.links.new(texture.outputs["Color"], emission.inputs["Color"])
material.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])

# Image portrait has a 2:3 aspect ratio. Its orb center is about (50%, 32%).
bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, 4.5), rotation=(math.pi / 2, 0, 0))
plate = bpy.context.object
plate.name = "Guardian | realistic artwork plate"
plate.scale = (3, 4.5, 1)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
plate.data.materials.append(material)

target = bpy.data.objects.new("Camera target | orb center", None)
bpy.context.collection.objects.link(target)
camera_data = bpy.data.cameras.new("Orb approach camera")
camera = bpy.data.objects.new("Orb approach camera", camera_data)
bpy.context.collection.objects.link(camera)
camera.location = (0, -12, 4.5)
camera_data.lens = 32
camera_data.sensor_fit = "VERTICAL"
camera_data.clip_start = 0.05
camera_data.clip_end = 100
track = camera.constraints.new("TRACK_TO")
track.target = target
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"
scene.camera = camera

for frame, lens, aim in (
    (1, 32, (0, 0, 4.5)),
    (60, 72, (0.18, 0, 5.65)),
    (120, 155, (0.36, 0, 6.80)),
):
    camera_data.lens = lens
    camera_data.keyframe_insert(data_path="lens", frame=frame)
    target.location = aim
    target.keyframe_insert(data_path="location", frame=frame)

scene.frame_set(1)
scene.render.filepath = start_path
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
bpy.ops.render.render(write_still=True)

scene.frame_set(120)
scene.render.filepath = portal_path
bpy.ops.render.render(write_still=True)

scene.frame_set(1)
scene.render.filepath = start_path
bpy.ops.wm.save_as_mainfile(filepath=blend_path)


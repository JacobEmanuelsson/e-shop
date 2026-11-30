import bpy, math, random, os
from mathutils import Vector

# Editable Blender blockout for the Void Arcade orb guardian.
# Run: blender --background --python blender/guardian_blockout.py
random.seed(27)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1100, 1300
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.00002, 0.00001, 0.00004, 1)
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
scene.view_settings.view_transform = "AgX"
scene.frame_start, scene.frame_end, scene.render.fps = 1, 120, 24

def mat(name, color, metal=0, rough=.35, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal; p.inputs["Roughness"].default_value=rough
    if emission:
        p.inputs["Emission Color"].default_value=(*emission,1)
        p.inputs["Emission Strength"].default_value=strength
    return m

skin=mat("Porcelain | moonlit",(.62,.55,.72),.08,.32)
silver=mat("Moon silver",(.72,.73,.90),.7,.22)
hair=mat("Silver-white hair",(.86,.87,1),.25,.23)
violet=mat("Royal violet silk",(.19,.02,.52),.2,.29)
bright=mat("Iris violet silk",(.40,.06,.82),.25,.25)
deep=mat("Void plum",(.025,.006,.07),.2,.3)
orbmat=mat("Orb | opal nebula",(.23,.12,.55),.15,.1,(.38,.12,1),1.2)
orbmat.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value=.42
glow=mat("Violet emission",(.44,.12,1),.05,.2,(.58,.18,1),3.2)
star=mat("Distant stars",(.5,.46,.8),0,.3,(.4,.35,.8),2)

def ball(name, loc, scale, material, seg=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(material)
    for f in o.data.polygons: f.use_smooth=True
    return o

def rod(name,a,b,radius,material,tip=.7):
    a,b=Vector(a),Vector(b); v=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=radius,radius2=radius*tip,depth=v.length,location=(a+b)/2)
    o=bpy.context.object; o.name=name; o.rotation_mode="QUATERNION"; o.rotation_quaternion=v.to_track_quat("Z","Y")
    o.data.materials.append(material); bevel=o.modifiers.new("Soft sculpt edges","BEVEL"); bevel.width=radius*.25; bevel.segments=3
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o

def line(name,points,width,material):
    c=bpy.data.curves.new(name,"CURVE"); c.dimensions="3D"; c.resolution_u=16; c.bevel_depth=width; c.bevel_resolution=3
    s=c.splines.new("BEZIER"); s.bezier_points.add(len(points)-1)
    for q,p in zip(s.bezier_points,points): q.co=p; q.handle_left_type="AUTO"; q.handle_right_type="AUTO"
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); o.data.materials.append(material)
    return o

def ring(name,loc,radius,width,material):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=width,major_segments=80,minor_segments=10,location=loc,rotation=(math.pi/2,0,0))
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    for f in o.data.polygons: f.use_smooth=True
    return o

# Mannequin silhouette; face and hands point toward the camera on negative Y.
ball("Torso blockout",(0,.02,3.86),(.55,.35,1.0),skin)
ball("Silver shoulder mantle",(0,0,4.58),(.85,.38,.27),silver)
ball("Neck",(0,-.02,4.94),(.18,.18,.31),skin)
ball("Face",(0,-.10,5.52),(.40,.32,.55),skin)
ball("Hair crown",(0,.04,5.82),(.47,.37,.38),hair)
for x in (-.15,.15): ball("Violet eye accent",(x,-.414,5.53),(.045,.014,.014),deep,16,10)
ball("Brow amethyst",(0,-.425,5.94),(.06,.025,.105),glow,16,12)
for side in (-1,1):
    p=ball("Shoulder armor",(side*.66,-.03,4.45),(.34,.29,.18),silver); p.rotation_euler[1]=-side*.2
ball("Chest jewel",(0,-.37,4.20),(.14,.045,.22),glow)

# Arms cradle the orb; simple taper forms preserve the pose for later sculpting.
for label,pts in (("Left",[(-.7,-.1,4.48),(-.91,-.43,4.12),(-.78,-1.02,4.16)]),
                  ("Right",[(.7,-.1,4.48),(.84,-.43,4.78),(.74,-1.0,4.69)])):
    rod(label+" upper arm",pts[0],pts[1],.16,skin,.8); rod(label+" forearm",pts[1],pts[2],.13,skin,.7)
    ball(label+" palm",pts[2],(.17,.12,.11),skin)
for i in range(4):
    x=-.91+i*.09; rod("Lower hand finger",(x,-1.07,4.17),(x+.04,-1.25,4.34),.036,skin,.38)
    x=.60+i*.085; rod("Upper hand finger",(x,-1.04,4.72),(x+.06,-1.22,4.53),.034,skin,.35)

# Orb is layered so its glow, spiral and orbital paths can be animated separately.
orb=ball("THE ORB | hero",(0,-1.34,4.55),(.78,.78,.78),orbmat,56,36)
ball("Orb inner glow",(0,-1.46,4.55),(.45,.45,.45),glow,40,28)
pts=[]
for i in range(80):
    t=2*math.pi*i/79; r=.05+.38*i/79
    pts.append((r*math.cos(t),-1.84+.035*math.sin(2*t),4.55+r*math.sin(t)))
line("Orb nebula spiral",pts,.018,hair)
ring("Orb equator",(0,-1.36,4.55),.84,.012,silver)
orbit=ring("Orb tilted orbit",(0,-1.34,4.55),.94,.009,glow); orbit.rotation_euler[1]=.48

# Tapered robe masses and front tabard.
for side in (-1,1):
    a=rod("Violet robe outer",(side*.20,.10,3.9),(side*.62,.14,.45),.40,violet,.06); a.rotation_euler[1]=side*-.1
    rod("Violet robe inner",(side*.13,-.2,3.8),(side*.28,-.23,.38),.28,bright,.04)
rod("Silver center tabard",(0,-.24,3.88),(0,-.28,.65),.28,silver,.035)
rod("Plum tabard inset",(0,-.32,3.42),(0,-.34,.88),.14,deep,.025)

# Floating white hair and silk ribbons create the wind-swept silhouette.
for side in (-1,1):
    line("White hair sweep",[(side*.28,.12,5.83),(side*.70,.10,5.48),(side*1.03,.08,5.84),(side*1.34,.05,5.60),(side*1.52,.02,5.92)],.09,hair)
    line("Hair wisp",[(side*.36,.20,5.75),(side*.82,.19,5.24),(side*1.23,.17,5.48),(side*1.53,.14,5.22)],.045,silver)
    line("Violet silk ribbon",[(side*.48,.16,4.42),(side*.98,.18,4.02),(side*1.28,.15,3.45),(side*1.56,.11,3.78),(side*1.72,.08,3.12)],.065,bright)
    line("Silver silk ribbon",[(side*.40,.22,4.20),(side*.82,.23,3.78),(side*1.14,.20,3.00),(side*1.43,.16,2.72)],.045,silver)
for i in range(8):
    side=-1 if i<4 else 1; k=i if i<4 else i-3
    line("Sculpt hair strand %02d"%i,[(side*.12,0,6.03),(side*(.28+.05*k),-.08,5.74),(side*(.48+.08*k),-.02,5.34),(side*(.64+.10*k),.02,5.15)],.031 if i%2 else .04,hair)

# Celestial halo and crescent crest.
ring("Halo outer silver",(0,.46,5.78),.91,.018,silver)
ring("Halo violet inner",(0,.43,5.78),.74,.012,glow)
for t in (0,math.pi/2,math.pi,3*math.pi/2):
    ball("Halo star point",(.91*math.cos(t),.42,5.78+.91*math.sin(t)),(.05,.03,.08),glow,12,8)
ball("Crescent crest",(0,.4,6.69),(.14,.06,.20),silver,20,12)

# Sparse stars; background remains almost entirely black.
for i in range(95):
    x=random.uniform(-5.5,5.5); z=random.uniform(-.2,8.3); y=random.uniform(2.5,4.0); r=random.choice((.01,.014,.02))
    ball("Void star %03d"%i,(x,y,z),(r,r,r),star,8,6)

def area(name,loc,color,power,size,target):
    d=bpy.data.lights.new(name,"AREA"); d.energy=power; d.shape="DISK"; d.size=size; d.color=color
    o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()
area("Orb white key",(0,-5,6.1),(.72,.62,1),460,4,(0,0,4.2))
area("Violet rim left",(-4,1,5.8),(.40,.08,1),1400,3,(0,0,4.2))
area("Silver rim right",(3,1.4,5.0),(.62,.66,1),1000,3,(0,0,4.0))
area("Lower violet fill",(0,-2,1.8),(.28,.08,.8),260,2.5,(0,0,3.2))

# Scroll-scrubbable dolly: frame 120 ends close to the glowing portal.
target=bpy.data.objects.new("Camera aim | orb",None); bpy.context.collection.objects.link(target); target.location=(0,-.9,4.5)
cd=bpy.data.cameras.new("Orb approach camera"); cam=bpy.data.objects.new("Orb approach camera",cd); bpy.context.collection.objects.link(cam)
cd.lens=55; cd.dof.use_dof=True; cd.dof.focus_object=target; cd.dof.aperture_fstop=8
track=cam.constraints.new("TRACK_TO"); track.target=target; track.track_axis="TRACK_NEGATIVE_Z"; track.up_axis="UP_Y"
scene.camera=cam
for f,pos in ((1,(0,-15.2,4.9)),(60,(0,-9.0,4.7)),(120,(0,-3.3,4.55))):
    cam.location=pos; cam.keyframe_insert(data_path="location",frame=f)
for f,s in ((1,.78),(60,.81),(120,.87)):
    orb.scale=(s,s,s); orb.keyframe_insert(data_path="scale",frame=f)

scene.frame_set(1)
here=os.path.dirname(os.path.abspath(__file__))
scene.render.filepath=os.path.join(here,"guardian-blockout.png")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here,"guardian-orb-blockout.blend"))
bpy.ops.render.render(write_still=True)


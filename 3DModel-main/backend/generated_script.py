import bpy

# Create table top
bpy.ops.mesh.primitive_cube_add(size=2)
table_top = bpy.context.object
table_top.scale = (2, 0.1, 2)
table_top.location = (0, 0, 0)

# Create table legs
for i in range(4):
    bpy.ops.mesh.primitive_cube_add(size=0.1)
    table_leg = bpy.context.object
    table_leg.scale = (0.1, 1, 0.1)
    if i == 0:
        table_leg.location = (-0.9, -0.9, -0.9)
    elif i == 1:
        table_leg.location = (-0.9, -0.9, 0.9)
    elif i == 2:
        table_leg.location = (0.9, -0.9, -0.9)
    else:
        table_leg.location = (0.9, -0.9, 0.9)

# Create glass
bpy.ops.mesh.primitive_cylinder_add(radius=0.5, depth=1, location=(0, 0, 1))
glass = bpy.context.object
glass.scale = (0.8, 0.8, 0.8)

# Set materials and colors
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        if obj.name == table_top.name:
            if len(obj.data.materials) == 0:
                mat = bpy.data.materials.new(name="TableTopMaterial")
                obj.data.materials.append(mat)
            obj.data.materials[0].diffuse_color = (0.8, 0.6, 0.4, 1)
        elif obj.name.startswith("Cube"):
            if len(obj.data.materials) == 0:
                mat = bpy.data.materials.new(name="TableLegMaterial")
                obj.data.materials.append(mat)
            obj.data.materials[0].diffuse_color = (0.4, 0.4, 0.4, 1)
        elif obj.name == glass.name:
            if len(obj.data.materials) == 0:
                mat = bpy.data.materials.new(name="GlassMaterial")
                obj.data.materials.append(mat)
            obj.data.materials[0].diffuse_color = (0.8, 0.8, 1, 0.5)

# Export as .glb
bpy.ops.export_scene.gltf(filepath="C:/Users/raazs/Desktop/project/backend/models/output.glb", export_format='GLB')
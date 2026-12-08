from PIL import Image, ImageDraw, ImageFont
import os, struct, math
from pygltflib import GLTF2, Scene, Node, Mesh, Primitive, Attributes, Buffer, BufferView, Accessor, Material, PbrMetallicRoughness, Asset

ROOT = os.path.dirname(__file__)
os.makedirs(os.path.join(ROOT, 'assets', 'images'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'assets', 'models'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'assets', 'targets'), exist_ok=True)

def hex_rgba(h):
    h = h.lstrip('#')
    return [int(h[i:i+2], 16)/255 for i in (0,2,4)] + [1.0]

def cylinder(name, cx, cy, cz, r, height, color, segments=24):
    verts=[]; indices=[]; colors=[] 
    z0=cz-height/2; z1=cz+height/2
    for z in (z0,z1):
        for i in range(segments):
            a=2*math.pi*i/segments
            verts += [cx+r*math.cos(a), cy+r*math.sin(a), z]
            colors += hex_rgba(color)
    for i in range(segments):
        ni=(i+1)%segments
        indices += [i, ni, segments+ni, i, segments+ni, segments+i]
    # top/bottom caps
    base=len(verts)//3
    verts += [cx,cy,z0]; colors += hex_rgba(color)
    verts += [cx,cy,z1]; colors += hex_rgba(color)
    bottom=base; top=base+1
    for i in range(segments):
        ni=(i+1)%segments
        indices += [bottom, ni, i]
        indices += [top, segments+i, segments+ni]
    return {'name':name,'verts':verts,'indices':indices,'colors':colors}

def box(name, cx, cy, cz, sx, sy, sz, color):
    x=sx/2; y=sy/2; z=sz/2
    verts=[
      cx-x,cy-y,cz-z, cx+x,cy-y,cz-z, cx+x,cy+y,cz-z, cx-x,cy+y,cz-z,
      cx-x,cy-y,cz+z, cx+x,cy-y,cz+z, cx+x,cy+y,cz+z, cx-x,cy+y,cz+z]
    indices=[
      0,2,1,0,3,2, 4,5,6,4,6,7, 0,1,5,0,5,4,
      3,7,6,3,6,2, 1,2,6,1,6,5, 0,4,7,0,7,3]
    return {'name':name,'verts':verts,'indices':indices,'colors':hex_rgba(color)*8}

def make_glb(filename, pieces):
    binary=bytearray(); accessors=[]; views=[]; meshes=[]; nodes=[]; materials=[]
    for pi,p in enumerate(pieces):
        mat_i=len(materials)
        c=p['colors'][:4]
        materials.append(Material(pbrMetallicRoughness=PbrMetallicRoughness(baseColorFactor=c, metallicFactor=0.0, roughnessFactor=0.65), doubleSided=True))
        def add_data(data, component_type, typ, target):
            off=len(binary)
            if isinstance(data[0], float):
                raw=struct.pack('<'+'f'*len(data),*data)
            else:
                raw=struct.pack('<'+'H'*len(data),*data)
            while len(raw)%4: raw+=b'\0'
            binary.extend(raw)
            bv=BufferView(buffer=0,byteOffset=off,byteLength=len(raw),target=target)
            bi=len(views); views.append(bv)
            ac=Accessor(bufferView=bi,componentType=component_type,count=len(data)//({'VEC3':3,'VEC4':4,'SCALAR':1}[typ]),type=typ)
            ai=len(accessors); accessors.append(ac)
            return ai
        pos=add_data(p['verts'],5126,'VEC3',34962)
        idx=add_data(p['indices'],5123,'SCALAR',34963)
        col=add_data(p['colors'],5126,'VEC4',34962)
        accessors[pos].min=[min(p['verts'][i::3]) for i in range(3)]
        accessors[pos].max=[max(p['verts'][i::3]) for i in range(3)]
        mesh=Mesh(primitives=[Primitive(attributes=Attributes(POSITION=pos,COLOR_0=col),indices=idx,material=mat_i)],name=p['name'])
        mi=len(meshes); meshes.append(mesh)
        nodes.append(Node(mesh=mi,name=p['name']))
    gltf=GLTF2(asset=Asset(version='2.0',generator='AR Menu Kafe self-made primitive generator'),
               scenes=[Scene(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,
               materials=materials,buffers=[Buffer(byteLength=len(binary))],bufferViews=views,accessors=accessors)
    gltf.set_binary_blob(bytes(binary))
    gltf.save_binary(os.path.join(ROOT,'assets','models',filename))

make_glb('burger.glb',[
    cylinder('BunBottom',0,0,0.018,0.100,0.036,'C98B3C'),
    cylinder('Patty',0,0,0.047,0.091,0.028,'513126'),
    box('Cheese',0,0,0.064,0.174,0.174,0.006,'F4BD35'),
    cylinder('Lettuce',0,0,0.071,0.104,0.008,'55A638'),
    cylinder('BunTop',0,0,0.107,0.101,0.070,'C98B3C')])

make_glb('iced-latte.glb',[
    cylinder('CupBody',0,0,0.075,0.045,0.150,'A77148'),
    cylinder('CreamTop',0,0,0.154,0.0455,0.008,'EAD2AC'),
    cylinder('Straw',-0.020,0.018,0.130,0.003,0.190,'4C3930')])

make_glb('red-velvet.glb',[
    cylinder('CakeLower',0,0,0.0225,0.080,0.045,'9D2534'),
    cylinder('FillingLower',0,0,0.051,0.081,0.012,'F2E7D5'),
    cylinder('CakeMiddle',0,0,0.0795,0.080,0.045,'9D2534'),
    cylinder('FillingUpper',0,0,0.108,0.081,0.012,'F2E7D5'),
    cylinder('CakeTop',0,0,0.1265,0.080,0.025,'9D2534'),
    cylinder('FrostingTop',0,0,0.145,0.082,0.012,'F2E7D5')])

def font(size):
    try: return ImageFont.truetype('arial.ttf', size)
    except: return ImageFont.load_default()

def target_image(filename, title, subtitle, bg, accent, symbol):
    im=Image.new('RGB',(900,600),bg)
    d=ImageDraw.Draw(im)
    accent=('#' + accent) if len(accent)==6 else accent
    d.rectangle((35,35,865,565),outline=accent,width=14)
    d.rectangle((70,70,830,530),outline=(245,238,220),width=5)
    d.ellipse((330,120,570,360),fill=accent)
    d.ellipse((365,155,535,325),fill=(245,238,220))
    d.text((450,420),symbol,anchor='mm',font=font(78),fill=accent)
    d.text((450,490),title,anchor='mm',font=font(56),fill=(46,29,22))
    d.text((450,535),subtitle,anchor='mm',font=font(28),fill=(46,29,22))
    im.save(os.path.join(ROOT,'assets','images',filename),quality=95)

target_image('burger.jpg','BURGER','RM 12.00  •  Fictional demo',(255,248,237),'C98B3C','B')
target_image('iced-latte.jpg','ICED LATTE','RM 9.00  •  Fictional demo',(238,246,244),'A77148','L')
target_image('red-velvet.jpg','RED VELVET','RM 11.00  •  Fictional demo',(250,238,238),'9D2534','V')

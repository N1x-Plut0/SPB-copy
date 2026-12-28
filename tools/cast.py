# Petlya | Character workshop. Blender 5.x -b -P tools/cast.py -- final
# One collection and one hierarchy per actor. X right, Y up, Z forward in game.
import bpy,sys,math,random,os,json,struct,base64
from math import sin,cos,pi,exp,sqrt
from mathutils import Vector, Matrix
from pathlib import Path
root=Path(__file__).resolve().parents[1]
out=root.parent/'outputs'
work=root.parent/'work'
out.mkdir(parents=True,exist_ok=True)
work.mkdir(parents=True,exist_ok=True)
mode=sys.argv[-1]
# id | name | build | coat | scarf | hair | style | hat | item | body width | height | skin | iris
cast="""
artem Артём m 30466b de442a 47291c curls - pack 1.03 1.025 e7a477 587785
lev Лев m 214936 e9a339 6a3b28 beard tweed book 1.12 1.055 e6a57b 59734d
nina Нина f 8d243e d5abd8 30212e waves - violin .96 1.01 f1b59c 694338
lamp Фонарщик old 443022 873c25 bbb0a3 beard flat lantern 1.06 1.04 d99269 655237
akakiy Акакий old 485565 7a8792 614637 bald - papers .92 .94 d8af91 5b778a
germann Германн m 273f32 a13129 332221 side bicorne medals .98 1.08 e3af87 515b58
countess Графиня elder 5c496c b8adca ddd1c8 bun bonnet pearl 1.02 .9 dca384 67637d
bridge Мостовщик m 384450 e68c35 805139 must flat vest 1.12 1.01 c08462 57624b
mosk Московский f 253e67 c84a4b 8a4325 bun rail badge 1.03 1 e9a777 597758
finl Финляндский old 1f3758 527384 a9a4a1 must rail specs 1.05 .96 d19d78 546679
gun Пушкарь m 394836 993a2a 34221c must peaked medals 1.12 1.06 e3a373 494b39
street0 Интеллигент old 413842 7f4740 928675 beard - briefcase .95 1 e7bb97 547071
street1 Бабушка elder 634959 938598 d9cfc3 bun shawl groceries 1.19 1 d7a58c 61746d
street2 Студентка f 355485 e8a972 422729 curls - headphones .93 1 c2825b 70553c
street3 Завсегдатай m 584333 4e8076 563222 beard beanie cup 1.09 1 e8b18b 4d6550
street4 Художница f 235860 d9a451 924322 waves beret canvas .94 1 eab38f 587481
street5 Моряк m e8e1c6 263e65 352621 must sailor stripes 1.09 1 c38d6c 3d5148
street6 Дворник old 414344 c06422 a39a88 beard fur broom 1.08 1 dcaa84 774e41
street7 Курьер m 283044 704331 2e211b side cap delivery .97 1 a16b49 503934
street8 Дама f cca378 a73137 382222 waves - cane .94 1 f1bd9d 5e6d5b
street9 Турист m 295883 789363 5a3f2c side cap map 1.02 1 d8a47b 6d583b
street10 Школьник boy ad3930 39578c 4a2a20 side beanie school .88 1 e8b791 4f716d
""".strip().splitlines()
V=Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=5 if mode=='draft' else 9
sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2
sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.threads_mode='FIXED'
sc.render.threads=min(6,os.cpu_count() or 4)

actors={}
def game(v): return v.x,v.z,-v.y
def b64(v): return base64.b64encode(v).decode('ascii')
for idx,spec in enumerate(cast[:4] if mode=='draft' else cast):
    def xyz(p): return V((p[0],-p[2],p[1]))
    def rgb(c):
        return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))
    def mix(a,b,w):
        return tuple(x*(1-w)+y*w for x,y in zip(a,b))
    materials={}
    def mat(name,color,rough=.57,metal=0,sub=0):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        m.diffuse_color=(*rgb(color),1)
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=m.diffuse_color
        p.inputs['Roughness'].default_value=rough
        p.inputs['Metallic'].default_value=metal
        if sub:
            p.inputs['Subsurface Weight'].default_value=sub
            p.inputs['Subsurface Scale'].default_value=.012
        materials[name]=m
        return name
    keyname,title,build,cloth,knit,locks,style,hat,item,breadth,tall,peach,eyeColor=spec.split()
    buildWidth=float(breadth);height=float(tall)
    hero=keyname in ('artem','lev','nina')
    street=keyname.startswith('street')
    if mode=='crowd' and not street:continue
    fine=hero or keyname=='lamp'
    feminine=build in ('f','elder')
    aged=build in ('old','elder')
    child=build=='boy'
    short=item in ('vest','badge','specs','headphones','cup','stripes','broom','delivery','map','school')
    rng=random.Random(441+idx)
    def tone(hexadecimal,scale):
        return ''.join('%02x'%min(255,int(int(hexadecimal[i:i+2],16)*scale)) for i in (0,2,4))
    def dye(k,c):
        a=materials[k]
        a.diffuse_color=(*rgb(c),1)
        a.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=a.diffuse_color

    skin=mat('Porcelain','f6b18b',.56,0,.085)
    face=mat('Peach','f6b18b',.6,0,.07)
    flush=mat('Rose','c87760',.66)
    freckle=mat('Freckles','a35a3d',.78)
    lip=mat('Vermilion','b45042')
    liplight=mat('Coral','d8745f',.48)
    umber=mat('Umber','672c27')
    lash=mat('Eyeliner','3b181a')
    white=mat('Ivory','eadacb',.35)
    lid=mat('Upper lid','cd8467',.63,0,.07)
    under=mat('Lower lid','de906b',.61,0,.08)
    crease=mat('Crease','8e4c39',.81)
    rosewater=mat('Waterline','b75f54',.48)
    ink=mat('Pupil','141322',.22)
    iris=mat('Jade','327769',.26)
    moss=mat('Olive fibers','9b9c42',.29)
    olive=mat('Iris shade','164536',.27)
    jade=mat('Fern','7da460',.32)
    glint=mat('Catchlight','ffffff',.15)
    materials[glint].node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(1,.98,.94,1)
    materials[glint].node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=1.8
    hair=mat('Auburn','8a331f',.44)
    copper=mat('Copper','bc4d23',.43)
    fire=mat('Ginger','d86b32',.44)
    sienna=mat('Sienna','a34121',.44)
    honey=mat('Amber','ed8a44',.42)
    rust=mat('Roots','672720',.52)
    coat=mat('Marigold','e49620',.49)
    panel=mat('Ochre','c47914',.54)
    collar=mat('Saffron','f3ae36',.49)
    piping=mat('Golden thread','fcca68')
    lining=mat('Coat lining','91511c')
    teal=mat('Petrol wool','146064',.88)
    pine=mat('Pine','103e46',.85)
    aqua=mat('Verdigris','257678',.88)
    denim=mat('Ink denim','293048',.78)
    suede=mat('Boot leather','593025',.5)
    strap=mat('Chestnut','834124',.51)
    hide=mat('Brandy','aa5831',.53)
    dark=mat('Espresso','331d20',.5)
    sole=mat('Rubber','201c29',.6)
    gold=mat('Antique brass','efae51',.32,.65)
    silver=mat('Nickel','b5bcc1',.31,.8)
    glass=mat('Lens','123149',.17,.5)
    studio=mat('Backdrop','323f53',.85)
    for k,c in [(skin,peach),(face,peach),(iris,eyeColor),(jade,tone(eyeColor,1.35)),(olive,tone(eyeColor,.5)),(moss,tone(eyeColor,1.22)),(under,tone(peach,.97)),(lid,tone(peach,.87)),(rosewater,tone(peach,.71)),(flush,tone(peach,.79)),(freckle,tone(peach,.64)),(umber,tone(locks,.62)),(lash,tone(locks,.42)),(crease,tone(peach,.62)),(lip,('a4374b' if feminine else tone(peach,.68))),(liplight,('cc5961' if feminine else tone(peach,.86))),(suede,'42222b' if feminine else '54382a'),(denim,'292232' if feminine else '303545')]:dye(k,c)
    for colors,base,levels in [([coat,panel,collar,piping,lining],cloth,[1,.72,1.2,1.54,.57]),([teal,pine,aqua],knit,[1,.75,1.24]),([hair,copper,sienna,fire,honey,rust],locks,[1,1.34,1.12,1.55,1.78,.64])]:
        for k,val in zip(colors,levels):dye(k,tone(base,val))
    cream=mat('Ivory linen','f6e4be')
    brim=mat('Felt',{'rail':'263959','peaked':cloth,'shawl':'932b3a','beret':'b32e32','tweed':'885637','flat':'594032','sailor':'f6ebd8','beanie':'b93729' if child else 'bf8330','cap':'233859','bonnet':'ded5c4'}.get(hat,'372f2c'))
    casing=mat('Instrument case','40212e')
    wick=mat('Lantern glass','ffbe5d')
    materials[wick].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.427,.084,1)
    materials[wick].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=3.4
    # Mesh construction in game space (right, up, forward), converted to Blender Z-up.
    model=bpy.data.collections.new(title)
    sc.collection.children.link(model)
    joints={}
    pivots={}
    def joint(key,pos,parent=None):
        ob=bpy.data.objects.new(keyname+' | '+key,None)
        model.objects.link(ob)
        ob.empty_display_type='PLAIN_AXES'
        ob.empty_display_size=.055
        if parent: ob.parent=joints[parent]
        pivots[key]=xyz(pos)
        ob.location=pivots[key]-pivots.get(parent,V((0,0,0)))
        joints[key]=ob
    joint('Root',(0,0,0))
    joint('Hips',(0,.913,0),'Root')
    joint('Body',(0,.913,0),'Hips')
    joint('Head',(0,1.55,.019),'Body')
    joint('Eyes',(0,1.676,.14),'Head')
    sides=[(-1,'L'),(1,'R')]
    for s,l in sides:
        joint('UpperArm'+l,(s*.204,1.361,.0),'Body')
        joint('Forearm'+l,(s*.221,1.071,-.004),'UpperArm'+l)
        joint('Thigh'+l,(s*.09,.913,0),'Hips')
        joint('Shin'+l,(s*.09,.473,0),'Thigh'+l)
    def sleeve(x,y,z,a):
        f=.004*sin(a*6+7*y)+.009*cos(a*3+71*y+sin(a*4))*exp(-((y-1.09)/.155)**2)
        return (x+sin(a)*f,y+.019*sin(3*a+13*y)*exp(-((y-1.056)/.135)**2),z+cos(a)*f)
    def group(part,title):
        global current,label,verts,polys,tags,shades
        current=part; label=title; verts=[];polys=[];tags=[];shades=[]
    def finish():
        mesh=bpy.data.meshes.new(label)
        mesh.from_pydata([xyz(x)-pivots[current] for x in verts],[],polys)
        mesh.update()
        mats=list(dict.fromkeys(tags))
        for m in mats: mesh.materials.append(materials[m])
        ids={m:i for i,m in enumerate(mats)}
        mesh.polygons.foreach_set('material_index',[ids[x] for x in tags])
        mesh.polygons.foreach_set('use_smooth',[True]*len(polys))
        obj=bpy.data.objects.new(label,mesh)
        obj.parent=joints[current]
        model.objects.link(obj)
        if shades:
            attr=mesh.color_attributes.new(name='Blush',type='FLOAT_COLOR',domain='POINT')
            attr.data.foreach_set('color',[c for col in shades for c in (*col,1)])
            nodes=materials[mats[0]].node_tree
            n=nodes.nodes.new('ShaderNodeVertexColor');n.layer_name='Blush'
            nodes.links.new(n.outputs['Color'],nodes.nodes['Principled BSDF'].inputs['Base Color'])
        return obj
    def grid(m,rows,cap=True,reverse=False):
        n=len(rows[0]);base=len(verts);N=len(rows)
        for row in rows: verts.extend(row)
        def polygon(t):
            polys.append(tuple(reversed(t)) if reverse else t);tags.append(m)
        for i in range(N-1):
            for j in range(n):
                a=base+i*n+j;b=base+i*n+(j+1)%n
                polygon((a,b,b+n,a+n))
        if cap:
            polygon([base+i for i in reversed(range(n))])
            polygon([base+(N-1)*n+i for i in range(n)])
    def loft(m,profiles,n=20,deform=None):
        rows=[]
        for p in profiles:
            y,w,d,z,x=(*p,0,0)[:5]
            row=[]
            for i in range(n):
                a=i*2*pi/n
                co=(x+w*sin(a),y,z+d*cos(a))
                row.append(deform(*co,a) if deform else co)
            rows.append(row)
        grid(m,rows)
    def egg(m,center,size,n=14,k=9,rot=(0,0,0)):
        if not fine:
            coarse=street and current not in ('Head','Eyes')
            n=min(n,8 if coarse else 16);k=min(k,5 if coarse else 10)
        from mathutils import Euler
        matrix=Euler(rot,'XYZ').to_matrix()
        rows=[]
        for j in range(k+1):
            b=pi*(j/k-.5)*.998
            ring=[]
            for i in range(n):
                a=i*2*pi/n
                p=V((size[0]*cos(b)*sin(a),size[1]*sin(b),size[2]*cos(b)*cos(a)))
                ring.append(V(center)+matrix@p)
            rows.append(ring)
        grid(m,rows)
    def spline(points,count=3):
        out=[]
        for i in range(len(points)-1):
            a,b,c,d=[points[max(0,min(len(points)-1,j))] for j in (i-1,i,i+1,i+2)]
            for j in range(count):
                t=j/count
                out.append(tuple(.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(-A+3*B-3*C+D)*t**3) for A,B,C,D in zip(a,b,c,d)))
        return out+[points[-1]]
    def tube(m,points,r,n=8,steps=2,flat=1,up=None):
        if not fine:
            coarse=street and current not in ('Head','Eyes')
            n=min(n,5 if coarse else 7);steps=min(steps,1 if coarse else 2)
        rr=r if isinstance(r,(tuple,list)) else [r]*len(points)
        lines=spline([(*p,w) for p,w in zip(points,rr)],steps)
        vec=[V(item[:3]) for item in lines];rings=[];b=V(up) if up else None
        for i,v in enumerate(vec):
            t=(vec[min(i+1,len(vec)-1)]-vec[max(0,i-1)]).normalized()
            if b is None: b=t.orthogonal().normalized()
            a=b.cross(t).normalized();b=t.cross(a).normalized()
            w=max(.00008,lines[i][-1])
            rings.append([v+(a*cos(j*2*pi/n)+b*flat*sin(j*2*pi/n))*w for j in range(n)])
        grid(m,rings)
    def band(m,pos,wh,r,n=24):
        x,y,z=pos;w,d=wh
        tube(m,[(x+w*sin(i*2*pi/n),y,z+d*cos(i*2*pi/n)) for i in range(n+1)],r,6,1)
    def block(m,center,size,bevel=.005,angle=0):
        x,y,z=center;w,h,d=[q*.5 for q in size]
        b=min(bevel,w*.9,h*.9,d*.9)
        rings=[]
        for dv,rad in [(-h,b*.2),(-h+b,b),(h-b,b),(h,b*.2)]:
            row=[]
            for i in range(4):
                for j in range(3):
                    a=pi*.5*(i+j/2)
                    X=(w-b)*(1 if i<2 else -1)+rad*sin(a)
                    Z=(d-b)*(1 if i in [0,3] else -1)+rad*cos(a)
                    row.append((x+X*cos(angle)-dv*sin(angle),y+X*sin(angle)+dv*cos(angle),z+Z))
            rings.append(row)
        grid(m,rings)
    def disk(m,center,r,deep,n=16):
        x,y,z=center
        tube(m,[(x,y,z-deep*.5),(x,y,z+deep*.5)],r,n,1)
    # Face — continuous surface with modeled cheeks, sockets, nose bridge and jaw.
    group('Head','01 | Face')
    rows=spline([(1.513,.007,.009,.099),(1.519,.034,.031,.086),(1.535,.06,.06,.065),(1.557,.087,.085,.042),(1.594,.106,.111,.025),(1.63,.125,.131,.013),(1.659,.135,.141,.004),(1.69,.137,.144,.002),(1.718,.14,.148,.004),(1.763,.141,.148,.002),(1.803,.12,.128,-.004),(1.84,.076,.089,-.008),(1.855,.004,.006,-.013)],6 if fine else 2 if street else 4)
    if street:
        # Resample before sculpting so the nose and eyelids survive export.
        rows=spline(rows,4)
        person=int(keyname[6:])
        # Lid opening, outer canthus, brow height, mouth width, smile, lip fullness, freckles
        aperture,tilt,brow,mouthWidth,expression,fullness,spots=[
            (.81,-.0008,.001,.043,.002,.84,4),(.78,-.001,.002,.046,.008,.82,7),
            (.95,.0035,.003,.046,.009,1.12,22),(.85,.001,-.002,.047,.006,.92,4),
            (.94,.0028,.004,.045,.010,1.04,34),(.84,.002,-.002,.048,.004,.88,8),
            (.75,-.0015,-.004,.043,-.001,.84,6),(.89,.002,.001,.048,.003,1.14,3),
            (.92,.003,.002,.044,.005,1.06,9),(.85,.0005,.001,.045,.008,.93,6),
            (1.01,.002,.001,.040,.009,.95,23)][person]
        # Pigment follows the base complexion, including on darker skin.
        def tint(base,target,amount):
            return ''.join('%02x'%round(int(base[i:i+2],16)*(1-amount)+int(target[i:i+2],16)*amount) for i in (0,2,4))
        dye(lip,tint(peach,'852f32',.68 if feminine else .53))
        dye(liplight,tint(peach,'bb5151',.62 if feminine else .46))
        dye(white,'e4d5c8')
        dye(lid,tint(peach,'a24e40',.27))
        dye(under,tint(peach,'b9614c',.12))
        dye(ink,'21191a')
        dye(freckle,tone(peach,.71))
        jaw,cheeks,nose=[
            (1.01,.98,1.12),(1.08,1.07,.95),(.94,.99,.89),(1.13,1.04,1.05),
            (.98,1.03,1.02),(1.10,1.01,1.07),(.98,1.04,1.08),(1.04,.98,.98),
            (.94,.97,1.05),(.99,1.02,1.02),(1.05,1.07,.90)][int(keyname[6:])]
        rows=[(y,w*(1+(jaw-1)*exp(-((y-1.553)/.043)**2)+(cheeks-1)*exp(-((y-1.634)/.04)**2)),d,z) for y,w,d,z in rows]
    if not feminine and not child:
        rows=[(y,w*(1+.16*exp(-((y-1.56)/.045)**2)),d,z) for y,w,d,z in rows]
    def g(x,y,u,v,w,h):
        return exp(-((x-u)/w)**2-((y-v)/h)**2)
    def relief(x,y):
        X=abs(x)
        bridge=.026*g(x,y,0,1.637,.016,.045)+.005*g(x,y,0,1.67,.019,.034)
        tip=.016*g(x,y,0,1.617,.017,.015)+.005*g(x,y,0,1.609,.006,.01)
        if street:bridge*=nose;tip*=nose
        ala=.011*g(X,y,.016,1.612,.01,.01)-.002*g(X,y,.012,1.606,.005,.003)
        mouth=.011*g(x,y,0,1.581,.046,.027)-.002*g(X,y,.044,1.585,.006,.008)
        philtrum=.003*g(X,y,.006,1.594,.003,.009)-.002*g(x,y,0,1.595,.005,.009)
        chin=.006*g(x,y,0,1.537,.036,.018)-.001*g(x,y,0,1.555,.022,.011)
        cheek=.015*g(X,y,.073,1.636,.04,.03)+.007*g(X,y,.101,1.652,.03,.029)
        orbit=-.016*g(X,y,.052,1.678,.041,.021)+.007*g(X,y,.055,1.703,.049,.014)
        if street:
            cheek*=.64 if aged or child else .9
            orbit*=.98
            # Tear trough, fold from nose to mouth, chin and asymmetric dimples.
            cheek-=g(X,y,.052,1.655,.033,.006)*(.0027 if aged else .0009)
            cheek-=g(X,y,.030+.62*(1.608-y),1.591,.006,.023)*(.0038 if aged else .0011)
            mouth-=g(X,y,mouthWidth,1.575+expression,.007,.007)*(.002+.001*sin(person))
            chin+=g(x,y,0,1.54,.032,.017)*(.004 if not feminine else .001)
            ala+=.002*g(X,y,.02,1.613,.008,.007)
        return bridge*(1.16 if aged else .78 if child else 1)+tip*(.7 if child else 1.18 if not feminine else .92)+ala+mouth+philtrum+chin+cheek*(1.33 if child or aged else .74)+orbit
    def front(x,y):
        for i in range(1,len(rows)):
            if rows[i][0]>=y:break
        a,b=rows[i-1],rows[i];t=(y-a[0])/(b[0]-a[0])
        _,w,d,z=[u+(v-u)*t for u,v in zip(a,b)]
        return z+d*sqrt(max(0,1-(x/w)**2))+relief(x,y)
    def sculpt(x,y,z,a):
        f=max(0,min(1,cos(a)*2.2))
        w=.62*g(abs(x),y,.071,1.633,.035,.025)+.48*g(x,y,0,1.618,.024,.018)
        col=mix(rgb(peach),rgb('b44135'),w*f*(.43 if street else .93 if aged or child else .57))
        col=mix(col,rgb('914939'),.62*g(abs(x),y,.056,1.696,.048,.016)*f)
        col=mix(col,rgb('a96354'),.36*g(abs(x),y,.056,1.66,.033,.01)*f+.28*g(abs(x),y,.017,1.609,.019,.006)*f)
        col=mix(col,rgb('b8674a'),.28*max(0,1-f))
        if street:
            X=abs(x)
            blush=g(X,y,.075,1.636,.037,.026)+.5*g(x,y,0,1.62,.018,.019)
            col=mix(col,rgb(tint(peach,'c04d35',.68)),.62*blush*f)
            shadow=.18*g(X,y,.039+.55*(1.594-y),1.59,.006,.021)+.24*g(X,y,.054,1.655,.031,.006)
            shadow+=.15*g(x,y,0,1.557,.028,.006)+.25*g(X,y,.015,1.606,.009,.004)
            if aged:
                shadow+=.15*g(X,y,.051,1.647,.026,.003)+.11*g(X,y,.087,1.672-.15*(X-.075),.016,.002)
            if not feminine and not child:
                col=mix(col,rgb('695251'),.18*g(X,y,.069,1.548,.071,.045)*f)
            col=tuple(c*(1-f*shadow+.012*sin(641*x)*sin(793*y)) for c in col)
        shades.append(col)
        return (x,y,z+f*relief(x,y))
    loft(face,rows,168 if street else 128 if fine else 74,sculpt)
    finish()
    group('Head','02 | Eyes, smile and freckles')
    for s,l in sides:
        egg(skin,(s*.141,1.647,.042),(.026,.038,.023),18,10)
        tube(skin,[(s*.14,1.619,.051),(s*.16,1.638,.057),(s*.168,1.661,.047),(s*.157,1.678,.05),(s*.135,1.669,.059)],.005,8,4)
        egg(flush,(s*.144,1.649,.059),(.013,.023,.008))
        tube(skin,[(s*.135,1.63,.063),(s*.151,1.649,.065),(s*.145,1.659,.065),(s*.137,1.657,.064)],[.003,.004,.003,.001],7,4)
        if feminine:egg(gold,(s*.145,1.617,.056),(.008,.009,.008),10,6)
        finish()
        group('Eyes','02 | Gaze '+l)
        def eye(u,v):
            x=s*(.05+.0252*u)
            y=1.675+(tilt if street else .003)*u+(.011 if v>0 else .0086)*v*(1-.27*u*u-.16*u)
            if street:
                # The upper lid peaks towards the nose. The lower one is flatter.
                y=1.675+tilt*u+(.0106 if v>0 else .0083)*v*(1-.25*u*u-(.21 if v>0 else -.075)*u)*aperture*(1+s*.021*sin(person))
                return x,y,.136-.0106*u-.004*u*u+.0054*(1-u*u)-.0018*v*v
            return x,y,.136-.011*u-.004*u*u+.0056*(1-u*u-v*v)
        def eyeDisk(m,rad,off=0,dx=0,dy=0):
            rings=[]
            for f in [.001,.24,.44,.67,.84,1]:
                row=[]
                for j in range(40):
                    a=j*pi/20
                    u=dx+f*rad*cos(a)
                    v=dy+f*rad*sin(a)*(1 if m==white else 2.22)
                    x,y,z=eye(u,v)
                    row.append((x,y,z+off))
                rings.append(row)
            grid(m,rings,False,s==1)
        if street:
            eyeDisk(white,1)
            for x,y,z in verts:
                u=(abs(x)-.05)/.0252
                t=(y-1.675-tilt*u)/.01
                shadow=min(.52,.11+.24*max(0,t)+.18*u*u)
                shades.append(mix(rgb('f2eae1'),rgb('976961'),shadow))
            finish()
            group('Eyes','02 | Cornea '+l)
        gaze=-.043+(.052 if idx%2==0 else -.064)*s
        if street:
            gaze=-.032+.035*sin(idx*1.73)*s
            # One continuous iris surface. The outer ring fades to a deep
            # limbus, with a warm irregular collarette around the pupil.
            detail=random.Random(384+person)
            grain=[detail.uniform(.65,1.4) for j in range(64)]
            pigment=rgb(eyeColor)
            pupil=.46+.032*cos(person*.7)
            rings=[]
            for radius in [.001,pupil-.024,pupil,pupil+.045,.59,.69,.77,.88,.936,.966,1.]:
                row=[]
                for j in range(64):
                    a=j*pi/32
                    u=gaze+.391*radius*cos(a)
                    v=.058+.949*radius*sin(a)
                    x,y,z=eye(u,v)
                    row.append((x,y,z+.00056+.00082*(1-radius*radius)))
                    if radius<pupil:
                        toneI=rgb('17131b')
                    else:
                        spokes=grain[j]*(1+.125*sin(21*a+radius*5))
                        light=(1.24-.62*sin(a))*(.82+.32*sin((radius-.45)*pi*2))
                        toneI=tuple(ch*light*spokes for ch in pigment)
                        warmth=.45*exp(-((radius-.555-.023*cos(13*a))/.075)**2)
                        toneI=mix(toneI,rgb('ad8046'),warmth)
                        toneI=mix(toneI,rgb('21202a'),min(.94,max(0,(radius-.844)*6.9)))
                    shades.append(toneI)
                rings.append(row)
            grid(iris,rings,False,s==1)
            finish()
            group('Eyes','02 | Gaze '+l)
        else:
            eyeDisk(white,1)
            eyeDisk(olive,.427,.00056,gaze,.106)
            eyeDisk(iris,.373,.00105,gaze,.106)
            eyeDisk(jade,.306,.00146,gaze,.065)
            eyeDisk(ink,.227,.0021,gaze,.115)
        detail=random.Random(411)
        for i in range(32 if fine else 0):
            a=2*pi*i/59
            ray=[]
            for t in [.209,.286,detail.uniform(.31,.377)]:
                x,y,z=eye(gaze+t*cos(a),.106+t*sin(a)*2.22)
                ray.append((x,y,z+.00177))
            tube(detail.choice([moss,jade,iris,iris,olive]),ray,[.00014,.00045,.00008],4,1)
        lights=[(-.0037,.0041,.0020),(.0047,-.0038,.00087),(-.006,.0026,.00069)] if street else [(-.0049,.0055,.00225),(.004,-.003,.00108),(-.0017,.007,.00078)]
        for dx,dy,r in lights:
            x,y,z=eye(gaze+s*dx/.0252,.104+dy/.011)
            egg(glint,(x,y,z+(.00168 if street else .003)),(r,r,r*.7),9,6)
        # Sculpt the upper and lower lid from the lash line into the socket.
        for side in [1,-1]:
            path=[]; fold=[];patch=[]
            for j in range(33):
                a=j*pi/32;u=-cos(a);v=side*sin(a)
                x,y,z=eye(u,v)
                path.append((x,y,z+.00052))
                dx=.006*u*s;dy=(.012 if side>0 else .01)*v
                row=[]
                for t in [0,.12,.35,.53,.75,1]:
                    X=x+dx*t;Y=y+dy*t
                    h=sin(pi*t)*(.0038 if side==1 else .0021)*(1-.6*u*u)
                    Z=(z+.0002)*(1-t)+(front(X,Y)-.0015*t)*t+h*.66
                    row.append((X,Y,Z))
                fold.append(row[3]);patch.append(row)
            base=len(verts);width=len(row)
            for r in patch:verts.extend(r)
            for j in range(32):
                for i in range(width-1):
                    p=base+j*width+i
                    q=(p,p+width,p+width+1,p+1)
                    polys.append(q if side*s==1 else q[::-1])
                    tags.append(lid if side==1 else under)
            width=(.00165 if feminine else .00119) if street else .0024
            tube(lash if side==1 else rosewater,path,[.00025+(width if side==1 else .00064)*sin(i*pi/34)**.65*(.61+.81*i/32) for i in range(33)],7,1)
            if side==1:
                tube(crease,fold,[.00008+.00066*sin(i*pi/32) for i in range(33)],5,1)
                for i in range(11 if fine else 20 if street else 0):
                    a=.64+i*.109 if street else 1.11+i*.138
                    x,y,z=eye(-cos(a),sin(a))
                    d=(.002+.005*i/19)*(.86+.21*sin(i*4))*(1 if feminine else .68) if street else .002+.005*i/14
                    tube(lash,[(x,y,z+.0009),(x+s*d*.45,y+.001,z+.003),(x+s*d,y+.002+d*.52,z+.005)],[.00063,.0004,.00006],5,2)
                x,y,z=path[-1]
                if not street or feminine:
                    tube(lash,[path[-9],path[-4],(x+s*.005,y+.004,z-.005)],[width,width*.75,.00012],6,3)
            else:
                for i in range(7):
                    x,y,z=path[18+2*i]
                    tube(crease,[(x,y,z+.0004),(x+s*.002,y-.002,z+.002)],[.00042,.00006],4,1)
            x,y,z=path[0]
            egg(rosewater,(x,y,z),(.0027,.0017,.0015),8,4)
        finish()
        group('Head','02 | Expression '+l)
        def eyebrow(t):
            x=s*(.021+.068*t)
            y=1.704+(.009 if feminine else .005)*sin(pi*t)+(.009*(t-.8) if keyname=="germann" else .004*(.6-t) if aged else 0)-.004*t*t+(.003 if s<0 else 0)
            if street:y+=brow+.0024*s*sin(person+1)*(1-t)+.0018*sin(5*t+person)
            return x,y,front(x,y)+.001
        tube(umber,[eyebrow(i/20) for i in range(21)],[.0003+.00485*(1-i/20)**.65*min(1,.61+i*.31) for i in range(21)],8,1,.54,(0,0,1))
        for i in range(23 if fine else 10 if street else 0):
            t=i/(12 if street else 30);x,y,z=eyebrow(t)
            w=.0044*(1-t)**.6
            tube(rust,[(x,y-w,z),(x+s*.004,y,z+.001),(x+s*(.004+.007*t),y+w,z+.0005)],[.00034,.0006,.00008],4,2)
        path=[]
        for j in range(10):
            x=s*(.007+.011*j/9);y=1.606+.00165*sin(pi*j/9)
            path.append((x,y,front(x,y)+.00032))
        tube(umber,path,[.00014+.00165*sin(pi*i/9) for i in range(10)],6,2)
        for i in range(23 if keyname in ("artem","lamp") else 4 if hero else spots if street else 0):
            x=s*rng.uniform(.003,.106);y=rng.gauss(1.637,.0093)
            r=rng.uniform(.00046,.00154)
            rings=[]
            for d in ([.001,1] if street else [.001,.62,1]):
                ring=[]
                for j in range(7):
                    a=j*2*pi/7;X=x+cos(a)*r*d;Y=y+sin(a)*r*d*.83
                    ring.append((X,Y,front(X,Y)+(.00051 if street else .00021)))
                rings.append(ring)
            grid(freckle if i%3==0 else flush,rings,False,True)
    def smile(u):
        if street:return 1.575+expression*u*u+.0026*sin(person*2+1)*u+.00058*cos(2*pi*u)
        return 1.575+(.003 if aged else .011 if keyname=="artem" else -.003 if keyname=="germann" else .006)*u*u+(.002 if idx%2==0 else -.002)*u+.00052*cos(2*pi*u)
    for side in [1,-1]:
        patch=[]
        for j in range(41):
            u=(j-20)/20;x=(mouthWidth if street else .044)*u
            width=max(.0001,1-u*u)
            y=smile(u)
            h=(.007+.002*exp(-((abs(u)-.29)/.19)**2)-.001*exp(-(u/.14)**2)) if side>0 else .0095
            if street:h*=fullness
            row=[]
            for k in range(7):
                t=k/6
                Y=y+side*(h*t+.00065*(1-t))*width
                z=front(x,Y)+width*(.0035*(1-t)+.0021*sin(pi*t))-.00009
                row.append((x,Y,z))
            patch.append(row)
        base=len(verts)
        for row in patch:verts.extend(row)
        for j in range(40):
            for i in range(6):
                p=base+j*7+i
                q=(p,p+7,p+8,p+1)
                polys.append(q if side==1 else q[::-1]);tags.append(lip if side==1 else liplight)
    path=[]
    for i in range(41):
        u=i/20-1;x=(mouthWidth if street else .044)*u;y=smile(u)
        path.append((x,y,front(x,y)+.00335*(1-u*u)+.00026))
    tube(umber,path,[.00045+.00084*sin(pi*i/40) for i in range(41)],6,1)
    finish()

    for o in model.objects:
        if o.type=='MESH' and (o.parent==joints['Head'] or street and o.parent==joints['Eyes']):
            for v in o.data.vertices:
                v.co.x*=.936
                v.co.z+=.017*min(v.co.z+(.126 if o.parent==joints['Eyes'] else 0)-.12,0)
    strandsets={}
    def fiber(m,points,r):
        for _ in range(2):
            points=[points[0]]+[(p+points[i]*2+q)*.25 for i,(p,q) in enumerate(zip(points,points[2:]),1)]+[points[-1]]
        if m not in strandsets:
            data=bpy.data.curves.new('Filaments '+m,'CURVE')
            data.dimensions='3D';data.resolution_u=2;data.bevel_resolution=0;data.bevel_depth=.00046
            obj=bpy.data.objects.new('Flyaways | '+m,data)
            obj.parent=joints['Head'];model.objects.link(obj);data.materials.append(materials[m])
            strandsets[m]=data
        curve=strandsets[m].splines.new('POLY')
        curve.points.add(len(points)-1)
        for i,p in enumerate(points):
            curve.points[i].co=(*(xyz(p)-pivots['Head']),1)
            curve.points[i].radius=r*(.14+.86*sin(pi*i/(len(points)-1))**.45)
    def wave(points,w,col,guide,th=.71):
        nn=len(points)
        sampled=spline(points,4)
        centers=[V(p) for p in sampled]; frames=[];rings=[];length=len(centers)-1
        b=V(guide)
        seed=rng.random()*6
        for i,v in enumerate(centers):
            f=i/length
            t=(centers[min(i+1,length)]-centers[max(i-1,0)]).normalized()
            a=b.cross(t).normalized();b=t.cross(a).normalized()
            angle=.51*sin(6.8*f+seed)+.57*f
            u=a*cos(angle)+b*sin(angle);h=b*cos(angle)-a*sin(angle)
            R=w*(.26+.74*sin(pi*f)**.56)*(1.15-.3*f)*min(1,(1.006-f)*5)
            frames.append((u*R,h*R*th))
            rings.append([v+u*R*cos(j*pi/6)+h*R*th*sin(j*pi/6) for j in range(12)])
        grid(col,rings)
        # Distinct copper streaks in the game silhouette
        for k in range(2):
            theta=.49+k*.74
            path=[]
            for i,(u,h) in enumerate(frames):
                angle=theta+.21*sin(i*.32)
                path.append(centers[i]+(u*cos(angle)+h*sin(angle))*.994)
            tube([sienna,fire,rust,copper][k],path,[.0001+.001*sin(pi*i/length) for i in range(length+1)],4,1)
        for k in range(99 if hero else 50):
            theta=rng.random()*2*pi
            phase=rng.random()*6
            amount=rng.random()
            loose=amount>.925
            distance=1+rng.uniform(-.008,.055)
            lift=rng.uniform(.001,.012) if not loose else rng.uniform(.011,.036)
            path=[]
            for i,(u,h) in enumerate(frames):
                f=i/length
                ang=theta+.14*sin(f*6+phase)+(.19 if loose else .04)*sin(9*f+phase)
                offset=u*cos(ang)+h*sin(ang)
                path.append(centers[i]+offset*distance+offset.normalized()*lift*sin(pi*f)**1.5)
            fiber(rng.choice([hair,sienna,rust,copper,copper,fire,honey,col,col,col]),path,rng.uniform(.26,1.14))
    # Transport an elliptical cross-section along the lock. Fine tapered
    # ribbons are actual triangles in the close mesh, including loose ends.
    strands=[]
    hair_rng=random.Random(2067+idx)
    def groom(P,w,col,guide,th):
        beard=P[0][1]<1.68
        points=[V(p) for p in spline(P,3 if beard else 4)]
        n=len(points)-1
        phase=hair_rng.uniform(0,2*pi)
        frames=[];rings=[];normal=V(guide).normalized()
        for i,v in enumerate(points):
            f=i/n
            tangent=(points[min(i+1,n)]-points[max(i-1,0)]).normalized()
            lateral=normal.cross(tangent)
            if lateral.length<.0001:lateral=tangent.orthogonal()
            lateral.normalize()
            normal=tangent.cross(lateral).normalized()
            angle=.35*sin(f*7+phase)+.48*f
            a=lateral*cos(angle)+normal*sin(angle)
            b=normal*cos(angle)-lateral*sin(angle)
            width=w*(.44+.62*sin(pi*f)**.63)*(1.07-.21*f)*min(1,.014+4.8*(1-f))
            a*=width;b*=th*width
            frames.append((a,b))
            row=[]
            for j in range(12):
                q=j*pi/6
                flute=1+.046*sin(4*q+f*4+phase)+.024*cos(6*q-3*f)
                row.append(v+flute*(a*cos(q)+b*sin(q)))
            rings.append(row)
        grid(col,rings)
        front=P[2][2]>.02 or P[-1][2]>.015
        count=7 if beard else 14 if front else 5
        for k in range(count):
            q=2*pi*(k+hair_rng.random()*.64)/count
            loose=k==0 or (front and k==4)
            lift=hair_rng.uniform(.003,.012) if loose else hair_rng.uniform(.0001,.0011)
            if beard:lift*=.52
            radius=hair_rng.uniform(.00023,.00062)*(.63 if loose else 1.)
            tint=hair_rng.choice([rust,hair,hair,sienna,copper,copper,fire] if not aged else [rust,hair,hair,sienna,copper])
            line=[]
            for i,(a,b) in enumerate(frames):
                f=i/n
                angle=q+.13*sin(f*7+phase)+.077*sin(f*12+q)
                vec=a*cos(angle)+b*sin(angle)
                flute=1+.046*sin(4*angle+f*4+phase)+.024*cos(6*angle-3*f)
                center=points[i]+vec*flute+vec.normalized()*(lift*sin(pi*f)**1.4+.00014)
                side=(b*cos(angle)-a*sin(angle)).normalized()
                side*=radius*(.12+.88*sin(pi*f)**.6)
                line.append((center-side,center+side))
            strands.append((tint,line))
    group('Head','03 | Hair')
    def lock(P,w,c=hair,g=(0,0,1),th=.68):
        if street:groom(P,w,c,g,th)
        elif not fine:
            n=len(P)
            tube(c,P,[w*(.43+.57*sin(pi*j/(n-1))**.5) if j<n-1 else .0009 for j in range(n)],7,2,th,g)
        else:wave(P,w,c,g,th)
    if style!='bald':
        egg(rust,(0,1.739,-.06),(.151,.13,.119),24,14)
        egg(hair,(0,1.793,-.008),(.148,.08,.148),24,12)
        for i in range(13):
            a=1.32+i*(2*pi-2.64)/12
            P=[]
            for j,(r,y) in enumerate([(.038,1.85),(.121,1.821),(.155,1.76),(.154,1.69),(.135,1.633),(.114,1.592)]):
                b=a+.13*sin(i+j*1.3)
                if style=='waves':
                    r+=.032*j/5
                    y-=.236*(j/5)**2
                P.append((r*sin(b),y+.009*sin(i*2.2+j),r*cos(b)-.021-.011*j*(style=='waves')))
            lock(P,.047 if style=='waves' else .031,[sienna,hair,rust,hair][i%4],(sin(a),0,cos(a)))
        if street and style=='curls':
            # Irregular curls over a soft crown, with two separate temple curls.
            egg(hair,(0,1.806,-.006),(.166,.105,.157),26,14)
            for j in range(2):
                for i in range(10-j):
                    a=(i-4.5+.57*j)*.341+hair_rng.uniform(-.083,.083)
                    sweep=1 if i>3 else -1
                    r=hair_rng.uniform(.023,.037)
                    h=1.773+.046*j+hair_rng.uniform(-.021,.02)
                    origin=V((.142*sin(a),h,.137*cos(a)-.004))
                    normal=V((sin(a),.25,cos(a))).normalized()
                    across=V((cos(a),0,-sin(a)))*sweep
                    curve=[(.059*sin(a),1.863,.052*cos(a))]
                    for k in range(11):
                        t=k/10;u=2*pi*t*.94+.6*sin(i*3.4)+.46
                        v=origin+across*(r*cos(u)+.041*t)+normal*(.014+.039*sin(pi*t)-.012*t)
                        v.y+=r*sin(u)+.067*(1-t)
                        curve.append(tuple(v))
                    lock(curve,hair_rng.uniform(.021,.032),hair_rng.choice([hair,hair,rust,sienna,copper]),tuple(normal),.79)
            for s,l in sides:
                lock([(s*.089,1.811,.078),(s*.124,1.768,.112),(s*.125,1.733,.125),
                      (s*.103,1.717,.137),(s*.106,1.7,.125),(s*.119,1.71,.115)],.011,sienna)
            lock([(-.075,1.839,.109),(-.038,1.802,.162),(-.046,1.756,.17),
                  (-.069,1.735,.151),(-.055,1.723,.143),(-.046,1.739,.149)],.014,copper)
        elif style=='curls':
            for j in range(2):
                for i in range(9-j):
                    a=(i-4+.5*j)*.353
                    x=.152*sin(a);z=.14*cos(a)+.005
                    y=1.784+.06*j+.012*sin(i*3+j)
                    P=[(x*.42,1.834,.024),(x*.81,y+.053,z*.73),(x-.021,y+.05,z+.026),(x-.03,y+.023,z+.039),(x-.012,y-.006,z+.044),(x+.011,y-.012,z+.039),(x+.024,y+.004,z+.023),(x+.013,y+.011,z+.012)]
                    lock(P,.031+rng.random()*.011,[hair,sienna,copper,hair][(i+j)%4])
            for s,l in sides:
                lock([(s*.098,1.816,.07),(s*.151,1.763,.061),(s*.14,1.727,.097),(s*.126,1.701,.081),(s*.132,1.673,.075)],.029)
        elif street and style=='waves':
            for s,l in sides:
                for j in range(5):
                    z=.101-j*.036
                    end=1.34+.032*sin(j*4+s)
                    P=[(-.042,1.841,.046-j*.021),(s*.058,1.856,z+.033),
                       (s*.113,1.793,z+.03),(s*(.143+.008*j),1.745,z),
                       (s*(.166+.008*j),1.692,z-.022),(s*(.154+.009*j),1.646,z-.056),
                       (s*(.139+.012*j),1.59,z-.011),(s*(.173+.012*j),1.533,z+.02),
                       (s*(.19+.011*j),1.473,z+.042),(s*(.158+.013*j),1.401,z+.058),
                       (s*(.173+.012*j),end,z+.045),(s*(.197+.012*j),end+.016,z+.018)]
                    P=[(x+.012*sin(i*1.36+j*2),y+.013*sin(j+s*i*.8),d+.011*cos(i+j)) for i,(x,y,d) in enumerate(P)]
                    lock(P,.039+.008*sin(j*2),[sienna,hair,copper,rust,hair][j],(.6*s,.1,.83))
                lock([(s*.086,1.786,.123),(s*.133,1.751,.10),(s*.143,1.697,.084),
                      (s*.119,1.654,.098),(s*.126,1.617,.119),(s*.144,1.602,.105)],.009,sienna)
            lock([(-.063,1.81,.105),(-.027,1.788,.156),(.05,1.762,.162),
                  (.106,1.754,.138),(.15,1.722,.09),(.17,1.693,.078)],.037,copper)
            lock([(-.054,1.812,.126),(-.082,1.768,.152),(-.13,1.749,.113),
                  (-.164,1.71,.073),(-.154,1.674,.045)],.021,sienna)
        elif style in ('waves','bun'):
            if style=='bun':egg(hair,(0,1.696,-.184),(.112,.096,.088),20,10)
            for s,l in sides:
                for j in range(4):
                    x=.135+.014*j
                    P=[(-.034,1.845,.048-j*.035),(s*.037,1.852,.118-.019*j),(s*.107,1.801+.011*j,.125-.027*j),(s*x,1.742,.082-.035*j),(s*(x+.006),1.689,.048-.033*j)]
                    if style=='waves':
                        P.extend([(s*(x+.018),1.626,.065-.054*j),(s*(x+.04),1.546,.019-.06*j),(s*(x+.006),1.442,.046-.084*j),(s*(x+.036),1.364,.115-.097*j),(s*(x+.012),1.315,.148-.098*j)])
                    else:P.extend([(s*.117,1.66,-.081),(s*.064,1.67,-.146)])
                    lock(P,.039,[hair,sienna,hair,copper][j])
            lock([(-.018,1.83,.097),(.048,1.817,.149),(.113,1.773,.13),(.148,1.715,.101),(.123,1.655,.1),(.139,1.632,.115)],.014,sienna)
        else:
            for i in range(6):
                d=i*.013
                lock([(.106,1.782,.066-d),(.058,1.818+d*.36,.111-d),(-.035,1.817+d*.47,.128-d),(-.1,1.788+d*.6,.115-d),(-.139,1.756,.078-d),(-.143,1.707,.05-d)],.026,[hair,sienna,copper][i%3])
    else:
        for s,l in sides:egg(hair,(s*.125,1.713,-.057),(.025,.061,.076))
    if style in ('beard','must'):
        if style=='beard':
            egg(rust,(0,1.538,.058),(.102,.064,.09),20,12)
            count=12 if street else 7
            for i in range(count*2+1):
                t=(i-count)/count;x=.124*t
                y=1.56+.11*abs(t)**2
                z=front(x,min(y,1.657))
                end=1.476+.067*t*t-(.029 if aged else 0)
                if street:end+=.01*sin(i*2.25)+.015
                lock([(x,y,z-.004),(x*.97,y-.022,z+.008),(x*.85,1.526+.051*t*t,.139-.06*t*t),(x*.66,end+.009,.146-.038*t*t),(x*.51,end,.134-.042*t*t)],.015 if street else .025,([hair,sienna,hair,rust] if street else [hair,copper,sienna,rust])[i%4])
        for s,l in sides:
            if street:
                for i in range(4):
                    lock([(0,1.598-.002*i,.151),(s*.018,1.595-.003*i,.16),(s*.041,1.587-.003*i,.15),(s*.053,1.58-.003*i,.138),(s*(.072-.004*i),1.576-.003*i,.117)],.006,[hair,sienna,hair,rust][i])
            else:lock([(0,1.598,.151),(s*.018,1.592,.16),(s*.041,1.583,.15),(s*.063,1.58,.138),(s*.079,1.597,.126)],.017,sienna)
            lock([(s*.007,1.596,.15),(s*.022,1.585,.163),(s*.047,1.577,.151),(s*.067,1.568,.133)],.011,hair)
    if aged:
        for s,l in sides:
            for i in range(3):
                P=[]
                for j in range(6):
                    x=s*(.078+.004*j);y=1.675-.003*i+(.0014-i*.0014)*j
                    P.append((x,y,front(x,y)+.0005))
                tube(crease,P,[.0002,.00064,.00067,.00046,.00039,.00009],5,1)
    def under_hat(p):
        x,y,z=p
        if hat=='-':return p
        k=min(1,max(0,(y-1.732)/.062))
        return (x*(1-.24*k),y-.026*k,z*(1-.22*k))
    if street:verts[:]=map(under_hat,verts)
    finish()
    if street and strands:
        group('Head','03b | Strands')
        for tint,line in strands:
            start=len(verts)
            for a,b in line:
                verts.extend([under_hat(a),under_hat(b)])
            for i in range(len(line)-1):
                p=start+2*i
                polys.append((p,p+1,p+3,p+2));tags.append(tint)
        finish()
    group('Head','04 | Headwear and jewellery')
    if hat in ('tweed','flat','rail','cap','peaked','sailor'):
        flat=hat in ('tweed','flat')
        band(dark,(0,1.77,-.006),(.16,.16),.016,32)
        if flat:
            egg(brim,(0,1.819,.008),(.196,.088,.219),32,17,(-.21,0,0))
            for i in range(8):
                P=[]
                for j in range(13):
                    b=1.86*j/12;a=pi*i/4
                    p=V((.196*sin(b)*sin(a),.089*cos(b),.22*sin(b)*cos(a)))
                    P.append((p.x,1.819+p.y*cos(.21)-p.z*sin(.21),.008+p.z*cos(.21)+p.y*sin(.21)))
                tube(strap if hat=='tweed' else dark,P,.0024,5,1)
            egg(dark,(0,1.91,.026),(.011,.006,.011))
        else:
            loft(brim,[(1.754,.164,.163),(1.802,.171,.177),(1.854,.204,.199),(1.87,.183,.18),(1.897,.064,.067),(1.899,.003,.003)],32)
            band(gold if hat!='sailor' else dark,(0,1.798,0),(.174,.181),.006)
            disk(gold,(0,1.822,.199),.02,.009)
        if hat!='sailor':
            egg(dark,(0,1.764,.146),(.15,.012,.104),28,8,(-.116,0,0))
    elif hat=='bicorne':
        egg(brim,(0,1.819,0),(.181,.13,.184))
        for s,l in sides:
            P=[(-.33,1.813,0),(-.208,1.84,s*.094),(0,1.864,s*.131),(.208,1.84,s*.094),(.33,1.813,0)]
            tube(brim,P,[.014,.084,.115,.084,.014],12,4,.34,(0,0,1))
            tube(gold,[(x,y+d,z) for (x,y,z),d in zip(P,[.013,.081,.112,.081,.013])],.006,6,4)
        disk(gold,(.106,1.87,.163),.034,.013)
        disk(teal,(.106,1.87,.172),.023,.012)
    elif hat in ('bonnet','shawl','beanie','beret','fur'):
        egg(brim,(.026 if hat=='beret' else 0,1.827,-.023),(.219 if hat=='beret' else .183,.077 if hat=='beret' else .139,.191),24,12,(0,0,.26 if hat=='beret' else 0))
        band(brim,(0,1.781,0),(.166,.161),.029)
        if hat in ('bonnet','shawl','fur'):
            for s,l in sides:
                tube(brim,[(s*.118,1.83,0),(s*.159,1.735,-.01),(s*.166,1.639,-.029),(s*.135,1.568,-.048)],.054,10)
            if hat=='bonnet':
                for i in range(25):
                    a=pi*i/24
                    egg(cream,(.175*cos(a),1.723+.14*sin(a),.076+.071*sin(a)),(.026,.021,.024),8,5)
        if child:egg(cream,(0,1.973,-.032),(.054,.053,.055))
    if keyname in ('lev','akakiy','finl','street0','street1','street3'):
        frameMetal=mat('Spectacle frame',{'street0':'96703c','street1':'aa7650','street3':'604536'}[keyname],.33,.5) if street else gold
        for s,l in sides:
            tube(frameMetal,[(s*.057+.047*cos(i*pi/18),1.674+.041*sin(i*pi/18),.168-.009*s*cos(i*pi/18)) for i in range(37)],.0025 if street else .0033,7,1)
            tube(dark,[(s*.102,1.68,.158),(s*.135,1.684,.119),(s*.155,1.677,.042),(s*.152,1.643,.019)],.0038,6,3)
        tube(frameMetal,[(-.011,1.677,.176),(0,1.685,.179),(.011,1.677,.176)],.0036,6,4)
    if item=='headphones':
        tube(dark,[(.194*cos(i*pi/20),1.664+.265*sin(i*pi/20),-.016) for i in range(21)],.017,6,1)
        for s,l in sides:egg(silver,(s*.182,1.661,.012),(.039,.068,.059))
    if item in ('pearl','violin'):
        for s,l in sides:
            tube(gold,[(s*.142,1.623,.054),(s*.147,1.584,.054)],.0023,5)
            egg(cream,(s*.147,1.586,.054),(.009,.015,.009))
    if verts:finish()
    group('Body','04 | Oilskin coat')
    loft(skin,[(1.349,.094,.103,0),(1.456,.062,.069,.012),(1.49,.055,.059,.012),(1.56,.052,.055,.015),(1.578,.055,.056,.021)])
    def flared(x,y,z,a):
        q=max(0,(.984-y)/.5)
        t=1+q*(.042*cos(a*8+.43)+.024*cos(12*a-1.1))+.019*sin(33*y+sin(a*4)*2)*sin(5*a+y)*exp(-((y-1.14)/.23)**2)
        return (x*t,y+.029*q*q*cos(a)+.008*q*sin(6*a),z*t)
    pattern=[(.471,.286,.256,-.046),(.481,.29,.258,-.046),(.502,.288,.256,-.046),
     (.63,.25,.224,-.029),(.829,.208,.167,-.016),(.895,.202,.16,-.012),
     (.963,.174,.144,0),(1.046,.154,.125,.006),(1.085,.159,.128,.011),
     (1.174,.177,.14,.023),(1.244,.189,.152,.024),(1.296,.2,.144,.018),
     (1.354,.212,.129,.006),(1.395,.186,.113,.001),(1.429,.121,.099,.005),(1.452,.073,.072,0)]
    if not feminine:
        pattern=[(y,w*(1+.19*exp(-((y-1.08)/.21)**2)-.17*max(0,.9-y)*2),d,z) for y,w,d,z in pattern]
    if short:pattern=[(.798,.213,.174,-.013),(.816,.214,.174,-.014)]+pattern[4:]
    if build=='elder':pattern=[(y-.22*max(0,.9-y)/.43,w,d,z) for y,w,d,z in pattern]
    loft(coat,spline(pattern,3 if fine else 1),48 if fine else 22,flared)
    def cpoint(y,a):
        for i in range(1,len(pattern)):
            if pattern[i][0]>=y:break
        p,q=pattern[i-1],pattern[i]
        t=(y-p[0])/(q[0]-p[0])
        _,w,d,z=[u+(v-u)*t for u,v in zip(p,q)]
        return flared((w+.003)*sin(a),y,z+(d+.003)*cos(a),a)
    for y,r,m in [(pattern[0][0]+.006,.005,panel),(pattern[0][0]+.02,.0017,piping)]:
        tube(m,[cpoint(y,i*pi/32) for i in range(65)],r,5,1)
    for a in [.082,.127,pi,2.31,-2.31,1.05,-1.05]:
        tube(panel if a!=.127 else piping,[cpoint(p[0],a) for p in pattern[:-1]],.002 if a!=.082 else .004,6,1)
    for y in [.648,.788,.928,1.147,1.282]:
        if y<pattern[0][0] or (not short and not feminine):continue
        x,y,z=cpoint(y,-.068)
        disk(dark,(x,y,z+.003),.017,.012)
        disk(gold,(x,y,z+.01),.009,.004)
    for s,l in sides:
        # Visible pocket flap, sloping toward the hip
        points=[cpoint(y,a*s) for y,a in [(.915,.445),(.88,.656),(.851,.896),(.805,1.16)]]
        tube(panel,points,.028,8,2,.32,(s*.66,0,.8))
        tube(collar,[V(p)+V((.007*s,.005,.005)) for p in points],.021,8,2,.4,(s*.66,0,.8))
        p=V(points[1])+V((s*.012,.002,.019))
        egg(gold,p,(.011,.01,.01),8,5)
    finish()
    group('Body','06 | Costume')
    if not short:
        for s,l in sides:
            tube(collar,[(s*.112,1.44,.03),(s*.159,1.397,.1),(s*.116,1.322,.154),(s*.034,1.22,.184)],[.038,.068,.056,.003],10,3,.35,(0,0,1))
            if not feminine:
                for y in [.851,.994,1.129,1.239]:
                    x,y,z=cpoint(y,.414*s)
                    disk(gold,(x,y,z+.002),.014,.009)
            if item=='medals':
                block(brim,(s*.171,1.408,.012),(.113,.031,.117),.011,-s*.22)
                block(gold,(s*.202,1.407,.014),(.023,.035,.119),.004,-s*.22)
        if item=='medals':
            for i in range(3):
                block([teal,cream,denim][i],(-.126+i*.029,1.246,.161),(.023,.064,.021))
                disk(gold,(-.126+i*.029,1.21,.181),.015,.016)
        if feminine:
            loft(panel,[(1.009,.167,.136,.002),(1.021,.166,.135,.002),(1.057,.165,.133,.003),(1.065,.161,.13,.003)],32)
            block(gold,(0,1.036,.146),(.09,.057,.014))
            block(hide,(0,1.036,.155),(.068,.036,.008))
    else:
        if item=='stripes':
            for j in range(8):
                y=.93+j*.059
                tube(denim,[cpoint(y,i*pi/24) for i in range(49)],.011,6,1)
        if item in ('broom','vest'):
            for s,l in sides:
                tube(teal,[(s*.12,.891,.134),(s*.106,1.214,.165),(s*.147,1.41,.063),(s*.167,1.416,-.064),(s*.12,.886,-.145)],.051,8,4,.36,(0,0,1))
            for y in [1.1,1.155]:
                tube(silver,[cpoint(y,i*pi/20) for i in range(41)],.019,6,1)
        if item in ('badge','specs'):
            block(gold,(-.103,1.232,.164),(.091,.054,.017))
            block(cream,(-.103,1.232,.178),(.076,.038,.008))
    if item=='pearl':
        for i in range(24):
            a=-1.4+2.8*i/23
            egg(cream,(.168*sin(a),1.353-.139*cos(a),.195*cos(a)),(.011,.012,.011),9,6)
    if verts:finish()

    if item not in ('medals','stripes','badge','specs','vest','pearl','delivery','map','broom'):
        group('Body','05 | Wool scarf')
        yarn={}
        loft(pine,[(1.347,.114,.101,.012),(1.407,.127,.105),(1.445,.112,.092),(1.465,.087,.071,.008)],36)
        for k,(y,col,r,angle) in enumerate([(1.389,pine,.045,-.12),(1.426,teal,.04,.12),(1.46,aqua,.039,-.125),(1.49,teal,.032,-.11)]):
            def loop(a,dy=0,dr=0):
                a+=pi
                return ((.149-k*.009+dr)*sin(a),y+.051*angle*sin(a)*4-.061*cos(a)+.011*sin(3*a+.9*k)+dy,(.166-k*.007+dr)*cos(a)+.009)
            tube(col,[loop(i*pi/24) for i in range(49)],r,10,1)
            # Continuous rows of interlaced wool loops around each fold.
            def woolrow(a,b,lift):
                return loop(a,(r+lift)*sin(b),(r+lift)*cos(b))
            for row in (range(-6,7) if fine else []):
                shade=[pine,teal,aqua,teal][k]
                if shade not in yarn:
                    data=bpy.data.curves.new('Wool '+shade,'CURVE')
                    data.dimensions='3D';data.bevel_resolution=0;data.bevel_depth=.00174
                    ob=bpy.data.objects.new('Purl | '+shade,data)
                    ob.parent=joints['Body'];model.objects.link(ob);data.materials.append(materials[shade])
                    yarn[shade]=data
                data=yarn[shade]
                path=[]
                for i in range(92):
                    for t,h,d in [(0,-.38,0),(.23,-.2,-.0013),(.12,.48,.00075),(.26,.73,.0015),(.5,.81,.0005),(.74,.73,.0015),(.88,.48,.00075),(.77,-.2,-.0013)]:
                        a=(i+t+.21*row)*pi/46
                        b=(row+h)*.009/r+.035*sin(a*8)+.02*cos(a*19+row)
                        path.append(woolrow(a,b,.00095+d+.00045*sin(a*71+row)))
                cur=data.splines.new('POLY')
                cur.points.add(len(path)-1);cur.use_cyclic_u=True
                cur.points.foreach_set('co',[c for p in path for c in (*(xyz(p)-pivots['Body']),1)])
            # A raised knitted rib which remains readable on the web mesh.
            for d in ([-.55,.24] if fine else []):
                tube(aqua if k==1 else teal,[woolrow(i*pi/115,d+.087*sin(i*2*pi/5),.0011) for i in range(231)],.00235,4,1)
        for s in [-1,1]:
            tube(pine if s<0 else teal,[(s*.07,1.411,.126),(s*.08,1.365,.165),(s*.098,1.273,.18),(s*.107,1.214+s*.023,.17)],[.04,.047,.04,.039],8,4,.31,(0,0,1))
        finish()
    group('Body','08 | Baggage')
    if item in ('pack','delivery','school','headphones','map','violin','book','papers'):
        for s,l in sides:
            if item in ('book','papers') and s<0:continue
            tube(strap if item!='violin' else casing,[(s*.141,1.125,-.166),(s*.164,1.38,-.109),(s*.166,1.424,.012),(s*.168,1.35,.118),(s*.136,1.216,.163),(s*.159,1.108,.096),(s*.173,1.045,.024)],[.022,.03,.031,.03,.024,.019,.016],9,4,.45,(0,0,1))
            block(gold,(s*.141,1.256,.169),(.057,.046,.016),.003,-.135*s)
            block(dark,(s*.141,1.256,.179),(.041,.028,.012),.003,-.135*s)
    if item in ('pack','headphones','delivery','school','map'):
        box=item=='delivery'
        base=gold if box else denim if item=='school' else strap if hero else panel
        tube(dark,[(-.066,1.37,-.224),(-.042,1.433,-.218),(.042,1.433,-.218),(.066,1.37,-.224)],.013,7,4)
        block(base,(0,1.164,-.233),(.466 if box else .357,.465,.229),.027 if box else .055)
        block(hide if hero else base,(0,1.299,-.322),(.369,.185,.097),.035)
        block(dark,(0,1.052,-.347),(.281,.159,.068),.019)
        block(base,(0,1.056,-.356),(.272,.138,.069),.016)
        for s,l in sides:
            block(suede,(s*.102,1.242,-.373),(.04,.246,.019))
            block(gold,(s*.102,1.19,-.388),(.054,.043,.013),.005)
            block(dark,(s*.102,1.19,-.398),(.04,.031,.006))
            disk(gold,(s*.102,1.151,-.387),.007,.009)
        if hero:
            tube(cream,[(-.244,1.405,-.252),(.239,1.405,-.252)],.047,20,1)
            for x in [-.123,.123]:
                tube(strap,[(x-.014,1.405,-.252),(x+.014,1.405,-.252)],.052,14,1)
            disk(gold,(0,1.153,.158),.032,.012)
            disk(cream,(0,1.153,.169),.024,.007)
            block(denim,(0,1.153,.176),(.006,.043,.008),.001,-.56)
            for s,l in sides:tube(gold,[(s*.074,1.38,.145),(s*.064,1.251,.194),(0,1.176,.164)],.0025,5,4)
    elif item=='violin':
        # Shaped instrument case with raised edge binding, handle, clasps and rosette.
        outline=[(.693,.012),(.704,.096),(.756,.154),(.857,.181),(.958,.158),(1.044,.1),(1.107,.118),(1.181,.144),(1.252,.114),(1.331,.072),(1.527,.061),(1.589,.072),(1.636,.059),(1.657,.01)]
        P=spline(outline,3)
        def casebend(x,y,z,a):
            return (x+(y-1.128)*.322,y,z-.045*exp(-((y-.75)/.16)**2))
        loft(casing,[(y,w,min(.102,w*.7+.039),-.248) for y,w in P],28,casebend)
        for s,l in sides:
            tube(hide,[casebend(s*w*.902,y,-.248-min(.102,w*.7+.039)*.434,0) for y,w in P],.0055,6,1)
        for y,w in outline[3:12:3]:
            block(gold,((y-1.128)*.322+w,y,-.25),(.022,.055,.078),.006,-.302)
        tube(strap,[(.088,1.031,-.248),(.18,1.047,-.255),(.237,1.192,-.255),(.161,1.205,-.254)],.014,7,3)
        for j in range(8):
            a=pi*j/4
            egg(gold,(-.077+.034*sin(a),.881+.034*cos(a),-.375),(.006,.016,.005),8,5,(0,0,-a))
        disk(cream,(-.077,.881,-.377),.011,.006)
        for s,l in sides:
            tube(gold,[(s*.059,1.332,.174),(s*.057,1.281,.201),(0,1.217,.195)],.0025,5,4)
        egg(gold,(0,1.208,.195),(.018,.024,.009))
        egg(iris,(0,1.208,.202),(.012,.018,.005))
    elif item in ('book','papers'):
        tube(strap,[(.16,1.424,.038),(.112,1.314,.171),(.028,1.196,.194),(-.094,1.057,.133),(-.195,.954,.072),(-.213,.898,-.101)],.022,8,4,.4,(0,0,1))
        tube(strap,[(.16,1.424,.038),(.15,1.381,-.103),(.014,1.155,-.16),(-.129,1.018,-.166)],.022,8,3,.36,(0,0,1))
        block(suede,(-.124,.891,-.213),(.39,.308,.159),.024,-.09)
        block(cream,(-.125,1.015,-.206),(.331,.143,.095),.014,-.09)
        block(hide,(-.124,.953,-.287),(.397,.154,.061),.024,-.09)
        for s,l in sides:
            block(strap,(-.124+s*.109,.912,-.312),(.04,.213,.024),.003,-.09)
            block(gold,(-.124+s*.109,.871,-.332),(.052,.039,.014),.003,-.09)
        if hero:
            tube(gold,[(.144,1.2,.149),(.138,1.086,.128),(.059,1.061,.141),(0,1.12,.144)],.003,6,5)
            disk(gold,(.143,1.196,.158),.025,.009)
    if verts:finish()
    if item in ('lantern','briefcase','broom','cup','cane','groceries','canvas','map','delivery'):
        group('ForearmR','09 | Hand prop')
        x=.236;y=.744
        if item=='lantern':
            tube(dark,[(x-.079,y-.12,.054),(x-.074,y-.023,.042),(x,y,.022),(x+.074,y-.023,.042),(x+.079,y-.12,.054)],.009,7,5)
            loft(dark,[(y-.182,.125,.125,.054,x),(y-.165,.126,.126,.054,x),(y-.114,.067,.067,.054,x),(y-.099,.032,.032,.054,x)],8)
            loft(wick,[(y-.33,.069,.069,.054,x),(y-.184,.093,.093,.054,x)],8)
            for i in range(8):
                a=i*pi/4
                tube(gold,[(x+.073*sin(a),y-.332,.054+.073*cos(a)),(x+.098*sin(a),y-.178,.054+.098*cos(a))],.006,5,1)
            loft(dark,[(y-.364,.067,.067,.054,x),(y-.342,.098,.098,.054,x),(y-.325,.099,.099,.054,x)],8)
        if item=='canvas':block(hide,(x,y-.075,.032),(.05,.39,.48))
        if item=='briefcase':
            block(suede,(x,y-.159,.033),(.109,.214,.349),.014)
            block(hide,(x,y-.063,.031),(.11,.147,.093))
        if item=='broom':
            tube(strap,[(x,.12,.134),(x,1.521,-.074)],.013,7)
            loft(gold,[(.088,.096,.067,.14,x),(.255,.064,.056,.113,x),(.334,.014,.014,.104,x)],9)
        if item=='cup':tube(teal,[(x,y,.008),(x,y,.138)],.037,10)
        if item=='cane':tube(dark,[(x,.184,.035),(x,y,.043),(x,y+.011,.094)],.013,6,2)
        if item=='groceries':
            egg(cream,(x,y-.183,.027),(.115,.148,.112))
            tube(strap,[(x,.513,-.031),(x,.74,.041),(x,.517,.085)],.013,6)
            tube(gold,[(x,.511,.067),(x+.085,.759,.164)],.027,7)
        if item=='map':block(cream,(x,y,.108),(.27,.018,.164))
        if item=='delivery':block(dark,(x,y,.067),(.068,.126,.016))
        finish()
    for s,l in sides:
        group('UpperArm'+l,'07 | Sleeve '+l)
        x=.205*s
        loft(coat,spline([(1.036,.047,.056,-.004,s*.221),(1.058,.067,.067,-.006,s*.221),(1.102,.078,.081,-.007,s*.221),
           (1.123,.068,.069,-.003,s*.22),(1.15,.074,.074,0,s*.217),
           (1.294,.081,.092,0,s*.21),(1.359,.087,.093,0,x),(1.391,.076,.08,0,s*.199),
           (1.413,.048,.053,0,s*.187),(1.42,.006,.009,0,s*.178)],3 if fine else 1),22 if fine else 12,sleeve)
        finish()
        group('Forearm'+l,'08 | Glove and cuff '+l)
        x=s*.221
        loft(coat,spline([(.803,.067,.069,.012,s*.239),(.815,.068,.072,.012,s*.238),
            (.878,.066,.07,.01,s*.235),(.926,.063,.065,.003,s*.23),
            (1.026,.077,.077,0,x),(1.044,.072,.072,-.004,x),(1.074,.069,.069,-.004,x),(1.106,.038,.04,-.008,x)],3 if fine else 1),22 if fine else 12,sleeve)
        band(panel,(s*.237,.851,.012),(.07,.072),.012)
        band(collar,(s*.239,.813,.012),(.067,.07),.004)
        egg(dark,(s*.304,.851,.037),(.008,.014,.014),10,6)
        # Gloves, separate thumb and curved fingers
        egg(suede,(s*.244,.77,.019),(.044,.078,.052))
        for j in range(4):
            z=.048-.021*j
            tube(dark,[(s*.251,.758,z),(s*.246,.718,z+.005),(s*.224,.696+.008*abs(j-1),z+.008),(s*.208,.7+.007*abs(j-1),z+.009)],[.014,.014,.012,.006],7,2)
        tube(suede,[(s*.222,.786,.04),(s*.204,.758,.063),(s*.202,.733,.066)],[.022,.017,.011],8)
        finish()
        group('Thigh'+l,'09 | Denim '+l)
        x=s*.09
        loft(denim,[(.436,.045,.05,.004,x),(.471,.067,.074,.008,x),(.551,.069,.078,.003,x),(.65,.085,.09,0,x),(.788,.095,.113,0,x),(.922,.083,.106,0,x)],16)
        finish()
        group('Shin'+l,'10 | Lace-up boot '+l)
        loft(denim,[(.172,.052,.059,0,x),(.246,.056,.067,-.008,x),(.338,.069,.078,-.016,x),(.391,.065,.073,-.01,x),(.452,.064,.071,.008,x),(.489,.065,.069,.007,x),(.511,.04,.05,0,x)],16)
        loft(suede,[(.028,.067,.142,.06,x),(.049,.075,.15,.064,x),(.069,.074,.146,.062,x),(.094,.071,.124,.046,x),
         (.118,.066,.086,.014,x),(.147,.061,.072,.0,x),(.186,.062,.068,-.002,x),(.22,.072,.081,-.004,x),(.236,.069,.079,-.004,x)])
        loft(sole,[(.003,.07,.145,.064,x),(.011,.077,.155,.062,x),(.029,.078,.157,.062,x),(.038,.074,.152,.062,x)])
        band(hide,(x,.04,.061),(.075,.153),.005)
        band(hide,(x,.225,-.004),(.071,.081),.009)
        for j in range(5 if not street else 0):
            y=.112+j*.022;z=.065+.035*exp(-j*.8)
            for k in [-1,1]:
                egg(gold,(x+k*.028,y,z),(.006,.006,.006),7,4)
                tube(strap,[(x+k*.032,y,z),(x,y+.009,z+.008),(x-k*.029,y+.018,z-.003)],.0035,5,2)
        finish()
    # Adult proportions. Head incl. chin, excluding hair = 23 cm. Shoulder
    # pivots 36 cm apart. Bake dimensions in mesh space so all exports agree.
    def body_scale(name):
        if name in ('Head','Eyes'): return (.79,.77,.773) if child else (.64,.67,.678) if feminine else (.694,.708,.68 if not aged else .70)
        if name.startswith('Shin'): return (.85,.86,1)
        if name.startswith('Thigh'): return (.9,.91,1)
        return (.884*buildWidth,.87*buildWidth,1)
    for key,pivot in joints.items():
        if pivot.parent:
            pivot.location=V([x*q for x,q in zip(pivot.location,body_scale(pivot.parent.name.split(" | ")[1]))])
        if key=='Head':
            pivot.location.y=-.028
        scales=body_scale(key)
        for ob in pivot.children:
            if ob.type=='CURVE':
                ob.scale=scales
            if ob.type=='MESH':
                ob.data.transform(Matrix.Diagonal((*scales,1)))
                if key.startswith('Forearm') and not ob.name.startswith('09 | Hand'):
                    for v in ob.data.vertices:
                        v.co.z+=.39*min(0,v.co.z+.274)
                ob.data.update()
    if fine:
        # Tactile surfaces for portrait lighting
        for name in [face,skin,coat,collar,panel,teal,pine,aqua,suede,strap,hide,hair,copper,rust,fire,sienna]:
            nt=materials[name].node_tree
            p=nt.nodes.get('Principled BSDF')
            wool=name in (teal,pine,aqua)
            skinlike=name in (face,skin)
            n=nt.nodes.new('ShaderNodeTexNoise')
            n.inputs['Scale'].default_value=260 if skinlike else 182 if wool else 108
            n.inputs['Detail'].default_value=3
            n.inputs['Roughness'].default_value=.68
            nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],n.inputs['Vector'])
            b=nt.nodes.new('ShaderNodeBump')
            b.inputs['Strength'].default_value=.5 if wool else .18 if not skinlike else .15
            b.inputs['Distance'].default_value=.00056 if skinlike else .005 if wool else .0019
            nt.links.new(n.outputs['Fac'],b.inputs['Height'])
            nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
            if wool:
                p.inputs['Sheen Weight'].default_value=.17
            elif name in (hair,copper,rust,fire,sienna):
                p.inputs['Roughness'].default_value=.58
            if not skinlike:
                mixNode=nt.nodes.new('ShaderNodeMixRGB')
                mixNode.blend_type='MULTIPLY'
                mixNode.inputs[0].default_value=.64
                mixNode.inputs[1].default_value=materials[name].diffuse_color
                nt.links.new(n.outputs['Fac'],mixNode.inputs[2])
                nt.links.new(mixNode.outputs[0],p.inputs['Base Color'])
    actors[keyname]=(joints,model,height)
    print('Ready',keyname,flush=True)
    if mode!='draft':
        for obj in model.objects:
            if obj.type!='MESH':continue
            mod=obj.modifiers.new('Web','DECIMATE')
            mod.ratio=(.055 if street else .13 if not fine else .28 if not hero else .49)
            if obj.name.startswith('01 |'):mod.ratio*=.52
            if obj.name.startswith('02 | Gaze'):mod.ratio*=.7
            if street:
                # Allocate triangles by feature, not by total character size.
                if obj.name.startswith('01 |'):mod.ratio=.58
                elif obj.name.startswith('02 | Cornea'):mod.ratio=1
                elif obj.name.startswith('02 | Gaze'):mod.ratio=.83
                elif obj.name.startswith('02 |'):mod.ratio=.84
                elif obj.name.startswith('03 |'):mod.ratio=.57
                elif obj.name.startswith('03b |'):mod.ratio=1
                elif obj.name.startswith('04 |'):mod.ratio=.77
                elif obj.parent==joints['Body']:mod.ratio=.13
            if 'Hand prop' in obj.name:mod.ratio=.65
if mode!='draft':
    graph=bpy.context.evaluated_depsgraph_get()
    bundle={}
    for actor,(parts,collection,hgt) in actors.items():
        result={}
        export_parts=list(parts.items())
        if actor.startswith('street'):
            export_parts.extend([('FarHead',parts['Head']),('FarEyes',parts['Eyes'])])
        for key,ob in export_parts:
            if key.startswith('Far'):
                for obj in ob.children:
                    if obj.type=='MESH':
                        if not obj.name.startswith('03b |'):
                            obj.modifiers['Web'].ratio=.036
                graph.update()
            data=bytearray();indices=bytearray();regions=bytearray()
            for childobj in ob.children:
                if childobj.type!='MESH':continue
                if key=='FarHead' and childobj.name.startswith('03b |'):continue
                mesh=childobj.evaluated_get(graph).data
                mesh.calc_loop_triangles()
                attr=mesh.color_attributes.get('Blush')
                offset=len(data)//12
                if offset+len(mesh.vertices)>65535:
                    raise ValueError(f'Index overflow for {actor} {key} {childobj.name} {offset+len(mesh.vertices)}')
                cols=[None]*len(mesh.vertices)
                animated=actor.startswith('street') and key in ('Eyes','Head')
                if animated:
                    labels={white:1,olive:2,iris:2,jade:2,moss:2,ink:2,glint:2,lash:3,lid:4,crease:5,under:6,rosewater:6}
                    skin_region=7 if attr or childobj.name.startswith('02 | Expression') else 0
                    ids=[labels.get(m.name.split('.')[0],0) if key=='Eyes' else skin_region for m in mesh.materials]
                    marks=bytearray(len(mesh.vertices))
                for tri in mesh.loop_triangles:
                    c=mesh.materials[tri.material_index].diffuse_color
                    for i in tri.vertices:
                        cols[i]=c
                        if animated:marks[i]=ids[tri.material_index]
                    indices.extend(struct.pack('<HHH',*[offset+i for i in tri.vertices]))
                if animated:regions.extend(marks)
                for v in mesh.vertices:
                    c=attr.data[v.index].color if attr else cols[v.index] or (0,0,0)
                    data.extend(struct.pack('<hhhbbbBBB',*[round(f*20000) for f in game(v.co)],*[round(f*127) for f in game(v.normal)],*[min(255,round(max(0,f)**(1/2.2)*255)) for f in c[:3]]))
            result[key]=[next((p for p,q in parts.items() if q==ob.parent),None),[round(f,6) for f in game(ob.location)],b64(data),b64(indices)]
            if regions:result[key].append(b64(regions))
        print('Web',actor,sum(len(v[3])//8 for v in result.values()),flush=True)
        bundle[actor]=result
    if mode=='crowd':
        current_cast=json.loads((root/'cast.js').read_text(encoding='utf8').split('const CITY_CAST=')[1].strip()[:-1])
        current_cast.update(bundle)
        bundle=current_cast
    (root/'cast.js').write_text('// Generated by tools/cast.py\nconst CITY_CAST='+json.dumps(bundle,separators=(',',':'))+';\n',encoding='utf8')
    if mode=='crowd':sys.exit(0)
    for parts,collection,hgt in actors.values():
        for obj in collection.objects:
            if obj.type=='MESH':obj.modifiers.clear()

# Studio, separate from exported model
world=bpy.data.worlds.new('White nights')
sc.world=world
world.use_nodes=True
bg=world.node_tree.nodes['Background']
bg.inputs['Color'].default_value=(.22,.278,.455,1)
bg.inputs['Strength'].default_value=.27
def area(name,pos,power,color,size,target=(0,1.25,0)):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power; data.color=color; data.shape='DISK'; data.size=size
    obj=bpy.data.objects.new(name,data);sc.collection.objects.link(obj)
    obj.location=xyz(pos);obj.rotation_euler=(xyz(target)-obj.location).to_track_quat('-Z','Y').to_euler()
area('Key | window',(.98,2.64,2.1),76,(1,.71,.53),1.7)
area('Reflected glow',(-.48,1.15,1.61),9,(1,.59,.39),1.1)
area('Fill | cool sky',(-2.25,2.21,1.87),32,(.62,.75,1),2)
area('Edge | streetlight',(-.46,2.56,-1.26),178,(1,.44,.16),.65)
area('Rim | canal',(2.4,2.82,-1.73),116,(.61,.81,1),1.4)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.006))
floor=bpy.context.object;floor.name='Studio ground';floor.data.materials.append(materials[studio])
camera=bpy.data.objects.new('Lookbook',bpy.data.cameras.new('Portrait lens'))
sc.collection.objects.link(camera);sc.camera=camera
def frame(target,angle,elev,size,w,h):
    camera.data.type='ORTHO';camera.data.ortho_scale=size*max(1,w/h)
    camera.location=xyz(target)+xyz((sin(angle)*6,elev,cos(angle)*6))
    camera.rotation_euler=(xyz(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x=w;sc.render.resolution_y=h
def render(path):
    sc.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)

for j,(actor,(parts,collection,hgt)) in enumerate(actors.items()):
    parts['Root'].scale=(hgt,)*3
    for s,l in sides:
        parts['UpperArm'+l].rotation_euler.y=-s*.132
        parts['Forearm'+l].rotation_euler.x=-.172
    parts['Head'].rotation_euler.x=-.047
    parts['Head'].rotation_euler.z=(.215 if j%2==0 else -.234)
    if actor=='lamp':
        parts['UpperArmR'].rotation_euler.x=-.59
        parts['ForearmR'].rotation_euler.x=.38
    parts['Root'].location.x=(j-1)*.66 if j<3 else ((j-3)%8-3.5)*.71
    parts['Root'].location.y=0 if j<3 else (1+(j-3)//8)*1.2
    parts['Root'].rotation_euler.z=.28 if j%2==0 else -.27
def show(start,stop,step,y,size,res,name):
    for j,(actor,(parts,collection,hgt)) in enumerate(actors.items()):
        collection.hide_render=not (start<=j<stop)
        parts['Root'].location=xyz(((j-(start+stop-1)/2)*step,0,0))
        if name=='Travellers':parts['Root'].rotation_euler.z=(.32 if j==0 else -.06 if j==1 else -.36)
        if name=='Luggage' and start<=j<stop:parts['Root'].rotation_euler.z+=pi
    frame((0,y,0),0,.22,size,*res)
    sc.render.resolution_percentage=60 if mode=='draft' else 100
    render((out if mode=='final' else work)/(name+'.png'))
frame((0,1.19,0),0,.19,1.74,1470,1310)
if mode=='final':
    bpy.context.preferences.filepaths.save_version=0
    for screen in bpy.data.screens:
        for spacearea in screen.areas:
            if spacearea.type=='VIEW_3D':
                space=spacearea.spaces.active
                space.region_3d.view_distance=4.4
                space.region_3d.view_location=(0,0,1.04)
                space.region_3d.view_rotation=camera.rotation_euler.to_quaternion()
                space.shading.color_type='MATERIAL'
                space.overlay.show_overlays=False
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Cast.blend'),compress=True)
show(0,3,.523,1.485,.999,(1660,952),'Travellers')
show(0,3,.751,.943,2.04,(1430,1210),'Coats')
if mode=='final':
    sc.cycles.samples=5
    show(0,3,.751,.96,2.044,(1410,1190),'Luggage')
    show(3,7,.636,1.199,1.605,(1550,911),'Night')
    show(7,11,.65,1.15,1.65,(1550,911),'Day')
    show(11,17,.653,.938,2.07,(1600,790),'Street')
    show(17,22,.667,.935,2.09,(1520,894),'Street2')

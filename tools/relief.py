"""그림의 결을 높이로 세우고, 블렌더(Cycles)로 해와 하늘빛을 계산해 다시 입힌다.
blender -b --factory-startup -P tools/relief.py -- <prop|ground|skin> <원본 폴더> <결과 폴더> 파일...
shortcut: 밝기를 높이로 보므로 짙은 무늬도 패여 보인다. 진짜 3D 모델이 생기면 그것으로 바꾼다"""
import math, os, sys
import bpy
import numpy as np

kind, src, dst, *files = sys.argv[sys.argv.index('--') + 1:]
# 잔결, 중간 굴곡, 윤곽의 부풀림(px), 빛을 섞는 세기, 해의 높이(도), 재질에 스미는 빛, 돌과 나무의 거친 잔결(px)
FINE, MID, ROUND, MIX, SUN, SOFT, GRAIN = {'prop': (5, 11, 16, .9, 34, 0, .8), 'ground': (6, 16, 0, .85, 42, 0, .8), 'skin': (3, 14, 26, 1.25, 34, 1, .3)}[kind]
GROW = float(os.environ.get('GROW', 1)) # 그림을 키우는 배율
PAD = 14

def blur(a, r):
    """가로세로 상자 흐림을 세 번 겹쳐 가우시안을 흉내 낸다"""
    r = max(1, int(r))
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode='edge').cumsum(ax)
            n = a.shape[ax]
            a = (np.take(p, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(p, range(n), ax)) / (2 * r + 1)
    return a

def grow(a, k):
    """쌍입방으로 키우고, 흐려진 만큼 결을 또렷하게 한다"""
    if k == 1: return a
    a = a.copy(); a[..., :3] *= a[..., 3:]
    for ax in (0, 1):
        n = a.shape[ax]; p = (np.arange(round(n * k)) + .5) / k - .5; i = np.floor(p).astype(int); t = p - i; out = 0
        for j in (-1, 0, 1, 2):
            d = np.abs(t - j); w = np.where(d < 1, 1.5 * d**3 - 2.5 * d**2 + 1, -.5 * d**3 + 2.5 * d**2 - 4 * d + 2)
            out = out + np.take(a, np.clip(i + j, 0, n - 1), ax) * w.reshape([-1 if s == ax else 1 for s in range(3)])
        a = out
    al = np.clip(a[..., 3], 0, 1); a[..., 3] = al; rgb = a[..., :3] / np.maximum(al, .02)[..., None]
    near = np.stack([blur(rgb[..., c] * al, 1) for c in range(3)], -1) / np.maximum(blur(al, 1), .02)[..., None]
    a[..., :3] = np.clip(rgb + (rgb - near) * .9, 0, 1)
    return a

def read(f):
    i = bpy.data.images.load(os.path.join(src, f)); w, h = i.size
    a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i)
    return grow(a.reshape(h, w, 4).astype(np.float64), GROW)

def height(a):
    al = a[..., 3]; size = min(al.shape); lum = a[..., :3].mean(2)
    def even(r):  # 윤곽 밖의 빈 곳이 섞이지 않게 흐린다
        return blur(lum * al, r) / np.maximum(blur(al, r), .02)
    a1, a2, a3 = even(1), even(max(2, size * .012)), even(size * .06)
    h = (lum - a2) * .5 * FINE * 4 + (a1 - a2) * FINE * 4 + (a2 - a3) * MID * 4
    if ROUND: h += ROUND * np.sqrt(np.clip(blur(al, size * .05) * 2 - 1, 0, 1))
    rnd = np.random.default_rng(7); n = rnd.normal(size=h.shape)
    h += GRAIN * (blur(n, 1) * 3 + blur(rnd.normal(size=h.shape), 3) * 8) * .5
    return h * al

arts = [(f, read(f)) for f in files]
cw, ch = max(a.shape[1] for _, a in arts) + PAD * 2, max(a.shape[0] for _, a in arts) + PAD * 2
cols = max(1, round(math.sqrt(len(arts) * ch / cw))); rows = math.ceil(len(arts) / cols); W, H = cols * cw, rows * ch
field = np.zeros((H, W)); spots = []
for n, (f, a) in enumerate(arts):
    x, y = n % cols * cw + PAD, n // cols * ch + PAD; h, w = a.shape[:2]; spots.append((x, y)); field[y:y + h, x:x + w] = height(a)
    if kind == 'ground': # 가장자리 밖도 이어진 땅으로 본다
        field[y - PAD:y + h + PAD, x - PAD:x + w + PAD] = np.pad(field[y:y + h, x:x + w], PAD, mode='edge')

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; me = bpy.data.meshes.new('m'); yy, xx = np.mgrid[0:H, 0:W]
me.vertices.add(W * H); me.vertices.foreach_set('co', np.stack([xx + .5, yy + .5, field], -1).astype(np.float32).ravel())
v = (yy[:-1, :-1] * W + xx[:-1, :-1]).ravel(); quads = np.stack([v, v + 1, v + W + 1, v + W], -1).astype(np.int32)
me.loops.add(quads.size); me.loops.foreach_set('vertex_index', quads.ravel()); me.polygons.add(len(quads)); me.polygons.foreach_set('loop_start', np.arange(0, quads.size, 4, dtype=np.int32))
me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(quads), bool)); o = bpy.data.objects.new('m', me); s.collection.objects.link(o)
m = bpy.data.materials.new('m'); b = m.node_tree.nodes.get('Principled BSDF') or m.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
out = next((n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'), None) or m.node_tree.nodes.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(b.outputs[0], out.inputs[0])
b.inputs['Base Color'].default_value = (.8, .8, .8, 1); b.inputs['Roughness'].default_value = .45 if SOFT else .8; b.inputs['Specular IOR Level'].default_value = .35 if SOFT else .15
if SOFT: b.inputs['Subsurface Weight'].default_value = 1; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = 3
me.materials.append(m)
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3; sun.angle = math.radians(9); sun.color = (1, .95, .86); so = bpy.data.objects.new('s', sun); so.rotation_euler = (math.radians(90 - SUN) * .707, math.radians(90 - SUN) * .707 * -1, 0); s.collection.objects.link(so)
# 왼쪽 위에서 든다: 빛이 오른쪽 아래로 나아가게 돌린다
from mathutils import Vector
e = math.radians(SUN); so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = Vector((math.cos(e) * .74, -math.cos(e) * .67, -math.sin(e))).to_track_quat('-Z', 'Y')
w = bpy.data.worlds.new('w'); s.world = w; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
wo = next((n for n in w.node_tree.nodes if n.type == 'OUTPUT_WORLD'), None) or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], wo.inputs[0]); bg.inputs[0].default_value = (.8, .9, 1, 1); bg.inputs[1].default_value = .9
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); cam.clip_end = 1000; co = bpy.data.objects.new('c', cam); co.location = (W / 2, H / 2, 300); s.collection.objects.link(co); s.camera = co
s.render.engine = 'CYCLES'; c = s.cycles; c.samples = int(os.environ.get('SPP', 48)); c.use_denoising = True; c.max_bounces = 3; s.render.resolution_x, s.render.resolution_y = W, H; s.render.resolution_percentage = 100
s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; tmp = os.path.join(dst, f'_light{os.getpid()}.exr'); s.render.filepath = tmp
bpy.ops.render.render(write_still=True)
i = bpy.data.images.load(tmp); L = np.empty(W * H * 4, np.float32); i.pixels.foreach_get(L); L = L.reshape(H, W, 4)[..., :3].astype(np.float64); bpy.data.images.remove(i); os.remove(tmp)

for (f, a), (x, y) in zip(arts, spots):
    h, w = a.shape[:2]; l = L[y:y + h, x:x + w]; al = a[..., 3]; solid = al > .6
    l = l / np.median(l[solid].mean(1)); l = 1 + (l - 1) * MIX
    c = np.where(a[..., :3] <= .04045, a[..., :3] / 12.92, ((a[..., :3] + .055) / 1.055) ** 2.4) * np.clip(l, .55 if SOFT else .2, 2)
    c = np.where(c > .7, .7 + .3 * (1 - np.exp(-(c - .7) / .3)), c) # 밝은 곳이 하얗게 날아가지 않게 눌러 준다
    a[..., :3] = np.clip(np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055), 0, 1)
    i = bpy.data.images.new(f, w, h, alpha=True); i.alpha_mode = 'STRAIGHT'; i.pixels.foreach_set(a.astype(np.float32).ravel())
    jpg = f.endswith('.jpg'); i.file_format = 'JPEG' if jpg else 'WEBP'; i.filepath_raw = os.path.join(dst, f); i.save(quality=84 if jpg else 88); bpy.data.images.remove(i)
print('OK', len(arts), W, H)

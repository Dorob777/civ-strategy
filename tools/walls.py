"""성벽, 지붕, 나무판의 재질을 블렌더로 굽는다. 사방이 이어지는 512px 흑백 그림이고, 게임이 종족의 색을 입힌다.
blender -b --factory-startup -P tools/walls.py -- <결과 폴더>"""
import math, os, sys
import bpy
import numpy as np
from mathutils import Vector

out = sys.argv[-1]; N = 512; PAD = 32; rnd = np.random.default_rng(3); yy, xx = np.mgrid[0:N, 0:N].astype(float) # y는 아래가 0

def noise(cells, octaves=4):
    """사방이 이어지는 잡음(-1~1)"""
    a = np.zeros((N, N)); amp = 1
    for _ in range(octaves):
        g = rnd.uniform(-1, 1, (cells, cells)); u, v = xx / N * cells, yy / N * cells; i, j = u.astype(int), v.astype(int); s, t = u - i, v - j; s, t = s * s * (3 - 2 * s), t * t * (3 - 2 * t)
        at = lambda p, q: g[q % cells, p % cells]
        a += amp * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t); cells *= 2; amp *= .5
    return a

def wall():
    h = np.zeros((N, N)); c = np.ones((N, N)); rows = 12; tall = N / rows; wob = noise(8) * 2.2; wob2 = noise(8) * 2.2
    for r in range(rows):
        n = rnd.integers(5, 8); cuts = np.sort((np.arange(n) + rnd.uniform(-.22, .22, n)) / n * N + rnd.uniform(0, N)) % N; cuts.sort()
        for k in range(n):
            x0, w = cuts[k], (cuts[(k + 1) % n] - cuts[k]) % N; dx, dy = (xx + wob - x0) % N, (yy + wob2 - r * tall) % N
            edge = np.minimum(np.minimum(dx, w - dx), np.minimum(dy, tall - dy)); inside = (dx < w) & (dy < tall) & (edge > 1.6); round_ = 1 - np.clip(1 - (edge - 1.6) / 7, 0, 1) ** 2
            lift = rnd.uniform(5, 9); tilt = (dx / w - .5) * rnd.uniform(-2, 2) + (dy / tall - .5) * rnd.uniform(-2, 2)
            h = np.where(inside, round_ * lift + tilt * round_, h); c = np.where(inside, rnd.uniform(.72, 1), c)
    c = np.where(h > 0, c, .5); return h + noise(32, 3) * np.where(h > 0, 1.1, .3), c * (1 + noise(5) * .1 + noise(64, 2) * .05)

def roof():
    rows = 16; tall = N / rows; cols = 16; wide = N / cols; h = np.zeros((N, N)); c = np.ones((N, N)); wob = noise(10) * 1.5
    for r in range(rows):
        for k in range(cols):
            dx, dy = (xx + wob - (k + r % 2 * .5) * wide) % N, (yy + wob + rnd.uniform(-1.5, 1.5) - r * tall) % N; drop = ((dx / wide - .5) ** 2) * tall * .7 # 기와의 둥근 아래 끝
            inside = (dx < wide) & (dy < tall * 1.35) & (dy > drop); top = 10 * (1 - dy / (tall * 1.35)) + rnd.uniform(0, 1.6); gap = np.minimum(dx, wide - dx) < 1.1
            win = inside & ~gap & (top > h); h = np.where(win, top, h); c = np.where(win, rnd.uniform(.74, 1), c)
    return h + noise(40, 3) * .5, c * (1 + noise(5) * .1)

def wood():
    n = 8; wide = N / n; k = (xx // wide).astype(int); dx = xx % wide; edge = np.minimum(dx, wide - dx); tone = rnd.uniform(.72, 1, n)[k]; lift = rnd.uniform(4, 7, n)[k]
    g = rnd.uniform(-1, 1, (16, N)); v = yy / N * 16; j = v.astype(int); t = v - j; grain = g[j % 16, xx.astype(int)] * (1 - t) + g[(j + 1) % 16, xx.astype(int)] * t # 세로로 긴 나뭇결
    return np.clip((edge - 1) / 4, 0, 1) * lift + grain * 1.1 + noise(6) * .5, np.where(edge < 1.5, .45, tone) * (1 + grain * .1 + noise(4) * .1)

def light(h):
    h = np.pad(h, PAD, mode='wrap'); H, W = h.shape; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; me = bpy.data.meshes.new('m'); Y, X = np.mgrid[0:H, 0:W]
    me.vertices.add(W * H); me.vertices.foreach_set('co', np.stack([X + .5, Y + .5, h], -1).astype(np.float32).ravel()); v = (Y[:-1, :-1] * W + X[:-1, :-1]).ravel(); q = np.stack([v, v + 1, v + W + 1, v + W], -1).astype(np.int32)
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); s.collection.objects.link(bpy.data.objects.new('m', me))
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3; sun.angle = .15; so = bpy.data.objects.new('s', sun); e = math.radians(38); so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = Vector((math.cos(e) * .7, -math.cos(e) * .7, -math.sin(e))).to_track_quat('-Z', 'Y'); s.collection.objects.link(so)
    w = bpy.data.worlds.new('w'); s.world = w; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); o = next((n for n in w.node_tree.nodes if n.type == 'OUTPUT_WORLD'), None) or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], o.inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .9
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = W; cam.clip_end = 999; co = bpy.data.objects.new('c', cam); co.location = (W / 2, H / 2, 300); s.collection.objects.link(co); s.camera = co
    s.render.engine = 'CYCLES'; s.cycles.samples = 64; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; s.render.resolution_x, s.render.resolution_y = W, H; s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; f = os.path.join(out, '_wall.exr'); s.render.filepath = f; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(f); a = np.empty(W * H * 4, np.float32); i.pixels.foreach_get(a); os.remove(f); return a.reshape(H, W, 4)[PAD:-PAD, PAD:-PAD, :3].mean(2)

for name, make in (('wall', wall), ('roof', roof), ('wood', wood)):
    h, c = make(); l = light(h); v = np.clip((c * l / np.median(l)) * .72, 0, 1) ** (1 / 1.15) # 가운데 밝기를 0.75쯤에 둔다
    i = bpy.data.images.new(name, N, N); i.pixels.foreach_set(np.dstack([v, v, v, np.ones_like(v)]).astype(np.float32).ravel()); i.file_format = 'JPEG'; i.filepath_raw = os.path.join(out, f'x-{name}.jpg'); i.save(quality=82); print('OK', name, round(float(v.mean()), 3))

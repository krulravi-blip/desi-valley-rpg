import zlib, struct

def save_png(name, w, h, px):
    raw = bytearray()
    for row in px:
        raw.append(0)
        for rgba in row: raw.extend(rgba)
    def ck(t, d): return struct.pack('!I', len(d))+t+d+struct.pack('!I', zlib.crc32(t+d)&0xffffffff)
    ih = struct.pack('!IIBBBBB', w, h, 8, 6, 0, 0, 0)
    with open(f'assets/{name}.png', 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n'+ck(b'IHDR', ih)+ck(b'IDAT', zlib.compress(bytes(raw), 9))+ck(b'IEND', b''))

def draw(name, rows, pal, sc=2):
    h, w = len(rows), len(rows[0])
    px = [[(0,0,0,0)]*(w*sc) for _ in range(h*sc)]
    for y, r in enumerate(rows):
        for x, ch in enumerate(r.ljust(w, '.')[:w]):
            c = pal.get(ch, (0,0,0,0))
            for dy in range(sc):
                for dx in range(sc): px[y*sc+dy][x*sc+dx] = c
    save_png(name, w*sc, h*sc, px)

def tile(name, base, acc, mode):
    px = []
    for y in range(16):
        row = []
        for x in range(16):
            c = base
            if mode=='g' and ((x*7+y*13)%19==0): c = acc
            elif mode=='w' and ((y in (3,11) and (x+y)%6<3)): c = acc
            elif mode=='s' and ((x*11+y*5)%17==0): c = acc
            elif mode=='p' and ((x*5+y*9)%11==0): c = acc
            elif mode=='d' and (y%4==0 or (x==7 and y%8<4)): c = acc
            row.append(c)
        px.append(row)
    out = [[px[y//2][x//2] for x in range(32)] for y in range(32)]
    save_png(name, 32, 32, out)

tile('grass', (82,158,64,255), (108,184,78,255), 'g')
tile('path', (205,168,112,255), (178,138,85,255), 'p')
tile('sand', (236,210,148,255), (214,182,118,255), 's')
tile('water', (38,112,188,255), (145,212,245,255), 'w')
tile('wood', (148,96,52,255), (96,58,28,255), 'd')
tile('volcano', (68,58,64,255), (112,56,48,255), 'p')

H = ["....kkkkkkkk....","...kHHHHHHHHk...","..kHHHHHHHHHHk..",".kkhhhhhhhhhhkk.","...kssssssssk...","...kseesseesk...","...kssssssssk...","....kttttttk....","...kttbbbbttk...","..kstbbbbbbtsk..","..k.kbbbbbbk.k..","....kbbbbbbk....","....kbbkkbbk....","....kbb..bbk....","....koo..ook....","....kkk..kkk...."]
pH = {'k':(25,18,22,255),'H':(232,188,72,255),'h':(108,58,28,255),'s':(246,204,164,255),'e':(22,28,40,255),'t':(205,58,52,255),'b':(48,98,186,255),'o':(74,44,24,255)}
draw('hero', H, pH, 2)
pN = dict(pH, H=(64,148,118,255), h=(218,168,68,255), t=(148,68,175,255), b=(58,132,82,255))
draw('npc', H, pN, 2)

T = [".....kkkkkk.....","...kkllllllkk...","..kllggggggllk..",".klgggggggggglk.",".kggllggggllggk.","kggggggggggggggk","kggddggggggddggk","kddddggggggddddk",".kddddddddddddk.","..kkddddddddkk..","....kkttttkk....",".....kttbbk.....",".....kttbbk.....","....kkttbbkk....","...kttttbbbbk...","...kkkkkkkkkk..."]
draw('tree', T, {'k':(20,42,20,255),'l':(112,198,82,255),'g':(58,148,58,255),'d':(32,96,42,255),'t':(118,74,38,255),'b':(78,46,22,255)}, 4)

HS = ["...........kkk..","......kkkk.kgk..","....kkRRRRkkgk..","...kRRrrrrRRkk..","..kRrrrrrrrrRk..",".kRrrrrrrrrrrRk.","krrrrrrrrrrrrrrk","kkkkkkkkkkkkkkkk",".kwwwwwwwwwwwwk.",".kwyywwddwwyywk.",".kwyywwddwwyywk.",".kwwwwkddkwwwwk.",".kwwwwkddkwwwwk.",".ksssskddkssssk.",".kkkkkkkkkkkkkk.","................"]
draw('house', HS, {'k':(32,20,16,255),'R':(218,86,58,255),'r':(172,54,40,255),'g':(115,120,130,255),'w':(238,214,170,255),'s':(194,166,122,255),'d':(118,64,32,255),'y':(255,228,112,255)}, 6)

B = [".......kr.......",".......krrk.....","......kwwwk.....",".....kwwwwwk....","....kwwwwwwsk...","...kwwwwwwwsk...",".......k........",".kkkkkkkkkkkkkk.",".kbbbbbbbbbbbbk.","..kbbddddddbbk..","...kddddddddk...","....kkkkkkkk...."]
draw('boat', B, {'k':(30,20,15,255),'r':(215,48,45,255),'w':(246,246,238,255),'s':(205,212,222,255),'b':(148,88,42,255),'d':(96,52,24,255)}, 4)

D = ["..ky........yk..","..kyk.kkkk.kyk..",".kwkkrrrrrrkkwk.","kwwwkRrrrrRkwwwk","kwwkkreRRelkkwwk",".kwk.krrrrk.kwk.",".kk..kkyykk..kk.","....krryyrrk....","...krrryyrrrk...","...krrryyrrrk...","....krrrrrrk....","...krrk..krrk...","...kyk....kyk...","....k......k....","......krrk......",".......kk......."]
draw('dragon', D, {'k':(28,10,14,255),'r':(196,32,38,255),'R':(238,78,48,255),'w':(126,22,34,255),'y':(248,198,58,255),'e':(255,255,130,255)}, 4)
print("REAL PIXEL ART PNGs CREATED!")

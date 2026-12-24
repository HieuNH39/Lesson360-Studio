import struct,json,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class V:
    def __init__(s,f):
        d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];s.j=json.loads(d[20:20+n]);s.b=d[28+n:]
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=CT[a['componentType']];c=NC[a['type']];st=v.get('byteStride')
        if st and st!=c*np.dtype(t).itemsize:
            return np.stack([np.frombuffer(s.b,t,c,o+k*st) for k in range(a['count'])])
        return np.frombuffer(s.b,t,a['count']*c,o).reshape(-1,c)
    def img(s,i):
        v=s.j['bufferViews'][s.j['images'][i]['bufferView']];return s.b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]

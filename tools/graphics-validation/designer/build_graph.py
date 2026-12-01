"""Independent minimal SBS graph: supplied mask -> metallic / roughness blends."""
import xml.etree.ElementTree as E
from pathlib import Path
import struct,zlib,binascii
D=Path(__file__).parent
root=E.Element('package')
def el(p,k,v=None):
 n=E.SubElement(p,k)
 if v is not None:n.set('v',str(v))
 return n
for k,v in [('identifier','PenumbraChannelCheck'),('formatVersion','1.1.0.202502'),('updaterVersion','1.1.0.202502'),('fileUID','{eb3134a3-bf65-43dd-86fc-efc521dff890}'),('versionUID','0')]:el(root,k,v)
el(root,'dependencies');g=el(el(root,'content'),'graph');el(g,'identifier','channel_check');el(g,'uid',100);el(g,'graphtype','standard')
outs=el(g,'graphOutputs');inputs=el(g,'paraminputs');pi=el(inputs,'paraminput');el(pi,'identifier','mask');el(pi,'uid',101);el(pi,'attributes');el(pi,'isConnectable',1);el(pi,'type',2);el(el(pi,'defaultValue'),'constantValueFloat1',0);w=el(pi,'defaultWidget');el(w,'name','');el(w,'options')
nodes=el(g,'compNodes');counter=200

def node():
 global counter
 counter+=10;n=el(nodes,'compNode');el(n,'uid',counter);el(el(n,'GUILayout'),'gpos',f'{counter*2} 0 0');out=el(el(n,'compOutputs'),'compOutput');el(out,'uid',counter+1);el(out,'comptype',2);return n,counter

def param(parent,name,typ,value):
 p=el(parent,'parameter');el(p,'name',name);el(p,'relativeTo',0);el(el(p,'paramValue'),typ,value)

n,mask=node();impl=el(el(n,'compImplementation'),'compInputBridge');el(impl,'entry',101);el(impl,'parameters')

def uniform(value):
 n,uid=node();cf=el(el(n,'compImplementation'),'compFilter');el(cf,'filter','uniform');ps=el(cf,'parameters');param(ps,'colorswitch','constantValueBool',0);param(ps,'outputcolor','constantValueFloat4',f'{value} {value} {value} 1');return uid

def connect(n,name,uid):
 c=n.find('connections')
 if c is None:c=el(n,'connections')
 c=el(c,'connection');el(c,'identifier',name);el(c,'connRef',uid);el(c,'connRefOutput',uid+1)

outputs=[]
for name,a,b in [('metallic',1,0),('roughness',.32,.78)]:
 bg,fg=uniform(a),uniform(b);n,uid=node();connect(n,'source',fg);connect(n,'destination',bg);connect(n,'opacity',mask);cf=el(el(n,'compImplementation'),'compFilter');el(cf,'filter','blend');el(cf,'parameters');outputs.append((name,uid))
outputs.append(('mask',mask));rootoutputs=el(el(g,'root'),'rootOutputs')
for idx,(name,uid) in enumerate(outputs):
 outid=1000+idx;out=el(outs,'graphoutput');el(out,'identifier',name);el(out,'uid',outid);el(out,'channels',2);usage=el(el(out,'usages'),'usage');el(usage,'components','R');el(usage,'name',name);el(usage,'colorspace','Linear');n=el(nodes,'compNode');el(n,'uid',2000+idx);connect(n,'inputNodeOutput',uid);el(el(el(n,'compImplementation'),'compOutputBridge'),'output',outid);ro=el(rootoutputs,'rootOutput');el(ro,'output',outid);el(ro,'format',0);el(ro,'usertag','')
base=el(g,'baseParameters');param(base,'outputsize','constantValueInt2','8 8');el(g,'options')
E.indent(root);E.ElementTree(root).write(D/'channel-check.sbs',encoding='utf-8',xml_declaration=True)
def chunk(name,data):return struct.pack('>I',len(data))+name+data+struct.pack('>I',binascii.crc32(name+data)&0xffffffff)
# Every column tests a separate 8-bit mask value; rows repeat.
raw=b''.join(b'\0'+bytes(range(256)) for _ in range(256))
(D/'mask-ramp.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',256,256,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))

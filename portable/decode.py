# Hapa owned compatibility decoder; MIT (see LICENSE.txt). Python 3 stdlib only.
import sys,json,base64,hashlib
SEP='\u2063'; END=chr(0xE007F)
def decode(text):
    raw=text.encode('utf-8',errors='strict')
    out={'bytes':len(raw),'codepoints':len(text)}
    if len(raw)>65536:return dict(out,state='oversize')
    try:
        if SEP not in text:return dict(out,state='none',message='No supported frame; hidden tags may have been stripped.')
        carrier,frame=text.split(SEP,1)
        if not frame.endswith(END):raise ValueError('Missing terminator or trailing text')
        tags=frame[:-1]
        if len(tags)>8192 or any(not 0xE0020<=ord(c)<=0xE007E for c in tags):raise ValueError('Invalid tag frame')
        version,body,digest=''.join(chr(ord(c)-0xE0000) for c in tags).split('.')
        if version!='hapa1':raise ValueError('Unsupported version')
        decoded=base64.urlsafe_b64decode(body+'='*((-len(body))%4))
        if base64.urlsafe_b64encode(decoded).decode().rstrip('=')!=body:raise ValueError('Noncanonical base64')
        if hashlib.sha256(body.encode('ascii')).hexdigest()!=digest:raise ValueError('Integrity mismatch')
        p=json.loads(decoded.decode('utf-8'))
        if set(p)!=set(('v','carrier','kind','content')) or type(p['v']) is not int or p['v']!=1 or p['kind'] not in ('note','pointer','json'):raise ValueError('Unsupported schema')
        if p['carrier']!=carrier or not carrier or not isinstance(p['content'],str) or not p['content'].strip():raise ValueError('Carrier/content mismatch')
        if len(carrier.encode())>1024 or len(p['content'].encode())>2048:raise ValueError('Budget exceeded')
        if p['kind']=='json':json.loads(p['content'])
        return dict(out,state='valid',carrier=carrier,payload=p,sender='unverified')
    except Exception as e:return dict(out,state='malformed',error=str(e))
if __name__=='__main__':
    data=(open(sys.argv[1],'rb') if len(sys.argv)>1 else sys.stdin.buffer).read(65537)
    print(json.dumps(decode(data.decode('utf-8',errors='strict')),ensure_ascii=False,indent=2))

"""Bệ đứng một người: đĩa kim loại hai tầng, vòng sáng quanh mép."""
from vatpham import *
def be():
    d=mat('beD','#141C46',.2,metal=.55,coat=1,noise_rough=.05); v=mat('beV','#8FE9FF',.3,emit='#4FD8FF',es=7); s=kim('#DCE5F7',.15); w=mat('beW','#2A3A86',.25,metal=.3,coat=1)
    xoay([(0,0),(2.62,0),(2.7,.08),(2.7,.3),(2.62,.38),(2.2,.42),(0,.42)],d,96); vong(2.7,.045,v,(0,0,.19)); 
    xoay([(0,.42),(2.08,.42),(2.16,.5),(2.16,.72),(2.08,.8),(0,.8)],w,96); vong(2.0,.035,s,(0,0,.81)); vong(1.72,.05,v,(0,0,.815)); tru(1.66,.03,mat('beM','#C9D6FF',.35,coat=.6),(0,0,.8),n=96)
def chup(n,f,cam,lens,w,h,nh=(0,0,0),spp=36): studio(); f(); may_anh(cam,nh,lens,w,h); ve('/home/claude/bl/ra/'+n+'.png',spp,100,trong=True)
if __name__=='__main__':
    if 'be' in sys.argv: chup('do-be',be,(0,-13,4.2),52,900,380,(0,0,.3))
    if 'dinh' in sys.argv:
        for i,c in enumerate(['#F43F5E','#F59E0B','#22C55E','#3B82F6','#8B5CF6','#EC4899']): chup(f'do-dinh{i}',lambda c=c:thanh_dinh(c),(0,-15,2.5),62,620,560,(0,0,1.55))

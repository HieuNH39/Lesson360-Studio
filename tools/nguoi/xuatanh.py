import cv2,glob,os,sys,shutil
O='/home/claude/nguoi/ra/';D='/home/claude/lesson360-studio/assets/nguoi/'
for f in glob.glob(O+'*.png'):
    im=cv2.imread(f,-1);cv2.imwrite(D+os.path.basename(f)[:-3]+'webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
for f in glob.glob(O+'*.bin'): shutil.copy(f,D)

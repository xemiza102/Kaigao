from pathlib import Path
import subprocess as sp, imageio_ffmpeg as ff, base64, json
p=Path(__file__).parent
tracks={f.stat().st_size:f for f in p.glob("*.wav")}
def mix(name,t,start,duration,gain):
    audio=sp.check_output([ff.get_ffmpeg_exe(),"-loglevel","error","-ss",str(start),"-t",str(duration),"-i",str(tracks[t]),"-af",f"volume={gain}dB,afade=t=in:d=0.01,afade=t=out:st={duration-0.065}:d=0.065","-ar","32000","-ac","1","-b:a","96k","-f","mp3","-"])
    return base64.b64encode(audio).decode()
a=3840044
b=1152044
bank={name:mix(name,*args) for name,*args in [
  ('step',a,.28,.52,-3),('step2',a,.87,.47,-5),('step3',a,1.42,.47,-5),
  ('radio',a,4.37,1.65,0),('echo',a,7.13,3.38,1),('power',a,10.97,2.18,-2),
  ('wind',a,13.65,6.21,12),('swipe',b,.33,.56,-1),('hit',b,1.83,.66,0),('snarl',b,3.48,1.87,-1)]}
(p.parent/'src'/'bank.json').write_text(json.dumps(bank))


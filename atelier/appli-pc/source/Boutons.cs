/* Coopô pour Windows — Boutons.cs
   Réduire, agrandir, fermer : trois dessins posés au-dessus de la page, à droite. Ils ne dépendent pas d'elle : ils marchent même si elle est en train de s'ouvrir, ou derrière une fenêtre de Coopô.
   Windows les reconnaît comme de vrais boutons : sur Windows 11, laisser la souris sur « agrandir » montre les places à l'écran. */
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace Coopo {

sealed class Boutons : NativeWindow {
  const int REDUIT=8, AGRANDIT=9, FERME=20; readonly IntPtr mere; int large, haut, dessus, appui; double e=1; bool max; Color encre=Color.White;
  public const int LARGE=138, HAUT=40;
  [StructLayout(LayoutKind.Sequential,Pack=1)] struct MELANGE { public byte op,drapeaux,alpha,format; }
  [StructLayout(LayoutKind.Sequential)] struct SUIVI { public int taille; public uint quoi; public IntPtr h; public uint temps; }
  [DllImport("user32")] static extern bool UpdateLayeredWindow(IntPtr h,IntPtr ecran,IntPtr place,ref Size t,IntPtr src,ref Point de,int cle,ref MELANGE m,int f);
  [DllImport("user32")] static extern bool TrackMouseEvent(ref SUIVI s);
  [DllImport("user32")] static extern IntPtr GetDC(IntPtr h);
  [DllImport("user32")] static extern int ReleaseDC(IntPtr h,IntPtr d);
  [DllImport("gdi32")] static extern IntPtr CreateCompatibleDC(IntPtr d);
  [DllImport("gdi32")] static extern bool DeleteDC(IntPtr d);
  [DllImport("gdi32")] static extern IntPtr SelectObject(IntPtr d,IntPtr o);

  public Boutons(IntPtr m){ mere=m; CreateHandle(new CreateParams{ Parent=m, Style=0x40000000|0x04000000, ExStyle=0x80000 }); }
  public void Place(int largeFenetre,double echelle,bool grande){ int l=(int)Math.Round(LARGE*echelle), h=(int)Math.Round(HAUT*echelle); bool redessine=l!=large||h!=haut||grande!=max; e=echelle; large=l; haut=h; max=grande; W.SetWindowPos(Handle,IntPtr.Zero,largeFenetre-l,0,l,h,0x10|0x40); if(redessine) Dessine(); }
  public void Devant(){ W.SetWindowPos(Handle,IntPtr.Zero,0,0,0,0,0x13); }
  public void Encre(Color c){ if(c==encre) return; encre=c; Dessine(); }

  void Dessine(){ if(large<3||haut<3) return; using(var b=new Bitmap(large,haut)){ using(var g=Graphics.FromImage(b)){ g.Clear(Color.FromArgb(1,encre)); g.SmoothingMode=SmoothingMode.AntiAlias; float u=(float)e, w=large/3f; var q=new[]{ REDUIT,AGRANDIT,FERME };
        for(int i=0;i<3;i++){ bool ici=dessus==q[i], bas=ici&&appui==q[i]; if(ici) using(var f=new SolidBrush(q[i]==FERME?Color.FromArgb(bas?200:255,232,17,35):Color.FromArgb(bas?20:32,encre))){ g.CompositingMode=CompositingMode.SourceCopy; g.FillRectangle(f,(float)Math.Round(i*w),0,(float)Math.Ceiling(w),haut); g.CompositingMode=CompositingMode.SourceOver; }
          float x=(float)Math.Round(i*w+w/2), y=(float)Math.Round(haut/2f), t=5*u; using(var p=new Pen(ici&&q[i]==FERME?Color.White:Color.FromArgb(ici?255:214,encre),1.15f*u){ StartCap=LineCap.Round, EndCap=LineCap.Round, LineJoin=LineJoin.Round }){
            if(i==0){ g.DrawLine(p,x-t,y,x+t,y); } else if(i==1&&!max){ using(var r=Petite.Rond(new RectangleF(x-4.5f*u,y-4.5f*u,9*u,9*u),1.6f*u)) g.DrawPath(p,r); }
            else if(i==1){ using(var r=Petite.Rond(new RectangleF(x-5*u,y-2.6f*u,7.6f*u,7.6f*u),1.5f*u)) g.DrawPath(p,r); using(var r=new GraphicsPath()){ r.AddLine(x-2.4f*u,y-5*u,x+3.5f*u,y-5*u); r.AddArc(x+2*u,y-5*u,3*u,3*u,270,90); r.AddLine(x+5*u,y-3.4f*u,x+5*u,y+2.4f*u); g.DrawPath(p,r); } }
            else { t=4.5f*u; g.DrawLine(p,x-t,y-t,x+t,y+t); g.DrawLine(p,x+t,y-t,x-t,y+t); } } } }
      IntPtr s=GetDC(IntPtr.Zero), d=CreateCompatibleDC(s), h=b.GetHbitmap(Color.FromArgb(0)), v=SelectObject(d,h); try{ var t=new Size(large,haut); var o=Point.Empty; var m=new MELANGE{ alpha=255, format=1 }; UpdateLayeredWindow(Handle,s,IntPtr.Zero,ref t,d,ref o,0,ref m,2); } finally{ SelectObject(d,v); W.DeleteObject(h); DeleteDC(d); ReleaseDC(IntPtr.Zero,s); } } }

  int Ou(IntPtr l){ var p=new W.POINT{ X=(short)((long)l&0xFFFF), Y=(short)(((long)l>>16)&0xFFFF) }; W.ScreenToClient(Handle,ref p); if(!max&&p.Y<4*e) return p.X>large-8*e?W.HTTOPRIGHT:W.HTTOP; int i=p.X*3/Math.Max(1,large); return i<=0?REDUIT:i==1?AGRANDIT:FERME; }
  static bool Un(int o){ return o==REDUIT||o==AGRANDIT||o==FERME; }
  void Sur(int o){ if(!Un(o)) o=0; if(o==dessus) return; dessus=o; if(o==0) appui=0; Dessine(); }
  protected override void WndProc(ref Message m){ switch(m.Msg){
      case W.WM_NCHITTEST: m.Result=(IntPtr)Ou(m.LParam); return;
      case 0xA0: Sur((int)m.WParam); { var s=new SUIVI{ quoi=2|0x10, h=Handle }; s.taille=Marshal.SizeOf(s); TrackMouseEvent(ref s); } m.Result=IntPtr.Zero; return;
      case 0x2A2: Sur(0); return;
      case 0xA1: if(Un((int)m.WParam)){ appui=(int)m.WParam; Sur(appui); Dessine(); } else { W.ReleaseCapture(); W.SendMessage(mere,0xA1,m.WParam,m.LParam); } m.Result=IntPtr.Zero; return;
      case 0xA2: { int o=(int)m.WParam, a=appui; appui=0; Dessine(); if(Un(o)&&o==a){ Sur(0); W.PostMessage(mere,0x112,(IntPtr)(o==REDUIT?0xF020:o==FERME?0xF060:max?0xF120:0xF030),IntPtr.Zero); } m.Result=IntPtr.Zero; return; }
      case 0xA3: case 0xA4: case 0xA5: m.Result=IntPtr.Zero; return;
      case W.WM_ERASEBKGND: m.Result=(IntPtr)1; return; }
    base.WndProc(ref m); }
}
}

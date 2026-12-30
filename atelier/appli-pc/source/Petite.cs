/* Coopô pour Windows — Petite.cs
   La petite fenêtre noire : quand Coopô s'installe, se met à jour ou s'enlève, et quand il manque quelque chose. Pendant qu'elle travaille, le logo fait un clin d'œil (Clin.cs). */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace Coopo {

sealed class Bouton : Control { readonly bool vert; bool dessus, appui; readonly float e;
  public Bouton(string t,bool v,float echelle){ Text=t; vert=v; e=echelle; TabStop=true; Cursor=Cursors.Hand; AccessibleRole=AccessibleRole.PushButton; AccessibleName=t; SetStyle(ControlStyles.UserPaint|ControlStyles.AllPaintingInWmPaint|ControlStyles.OptimizedDoubleBuffer|ControlStyles.Selectable|ControlStyles.SupportsTransparentBackColor,true); BackColor=Color.Transparent; }
  protected override void OnMouseEnter(EventArgs a){ dessus=true; Invalidate(); base.OnMouseEnter(a); }
  protected override void OnMouseLeave(EventArgs a){ dessus=appui=false; Invalidate(); base.OnMouseLeave(a); }
  protected override void OnMouseDown(MouseEventArgs a){ appui=true; Focus(); Invalidate(); base.OnMouseDown(a); }
  protected override void OnMouseUp(MouseEventArgs a){ appui=false; Invalidate(); base.OnMouseUp(a); }
  protected override void OnGotFocus(EventArgs a){ Invalidate(); base.OnGotFocus(a); }
  protected override void OnLostFocus(EventArgs a){ Invalidate(); base.OnLostFocus(a); }
  protected override void OnKeyDown(KeyEventArgs a){ if(a.KeyCode==Keys.Enter||a.KeyCode==Keys.Space){ a.Handled=true; OnClick(EventArgs.Empty); } base.OnKeyDown(a); }
  protected override bool IsInputKey(Keys k){ return k==Keys.Enter||base.IsInputKey(k); }
  protected override void OnPaint(PaintEventArgs a){ var g=a.Graphics; g.SmoothingMode=SmoothingMode.AntiAlias; g.TextRenderingHint=TextRenderingHint.ClearTypeGridFit; var f=vert?Color.FromArgb(212,255,63):Color.FromArgb(38,38,44); if(appui) f=ControlPaint.Dark(f,.02f); else if(dessus) f=vert?Color.FromArgb(222,255,110):Color.FromArgb(52,52,60);
    using(var p=Petite.Rond(new RectangleF(1,1,Width-3,Height-3),13*e)) using(var b=new SolidBrush(f)){ g.FillPath(b,p); if(Focused&&ShowFocusCues) using(var s=new Pen(Color.White,1.6f*e)) g.DrawPath(s,p); }
    TextRenderer.DrawText(g,Text,Font,ClientRectangle,vert?Color.FromArgb(17,17,20):Color.FromArgb(240,240,244),TextFormatFlags.HorizontalCenter|TextFormatFlags.VerticalCenter|TextFormatFlags.NoPrefix); } }

sealed class Petite : Form {
  // Les titres sont dans la police de Coopô (Outfit). Windows ne l'a pas : chacun est une petite image, faite par mots/faire.js. Un titre qui change ici : relancer cet outil.
  static readonly Dictionary<string,string> TITRES=new Dictionary<string,string>{ {"installe","Coopô s'installe"},{"maj","Coopô se met à jour"},{"pret","C'est prêt !"},{"enleve","Désinstaller Coopô ?"},{"range","On range tout"},{"fait","C'est fait"},{"rate","Ça n'a pas marché"},{"outil","Il manque un outil"},{"presque","On y est presque"},{"panne","Coopô ne s'ouvre pas"} };
  static readonly Color FOND=Color.FromArgb(11,11,13), GRIS=Color.FromArgb(164,164,174), RAIL=Color.FromArgb(40,40,46), VERT=Color.FromArgb(212,255,63);
  readonly float e=W.EchelleSouris(); readonly Font petit, bouton; readonly bool calme=W.Calme(); string titre="installe", texte=""; Bitmap image; bool travaille, tourne; double temps, montre, vise, vitesse=1; TaskCompletionSource<bool> sourire;
  protected override CreateParams CreateParams { get { var p=base.CreateParams; p.ClassStyle|=0x20000; return p; } }   // une ombre
  public Petite(){ Text="Coopô"; AutoScaleMode=AutoScaleMode.None; FormBorderStyle=FormBorderStyle.None; StartPosition=FormStartPosition.CenterScreen; ClientSize=new Size(N(340),N(400)); BackColor=FOND; DoubleBuffered=true; Icon=Alertes2.Icone(); MaximizeBox=false; KeyPreview=true;
    petit=Police("Segoe UI Variable Text",14.5f,FontStyle.Regular); bouton=Police("Segoe UI Variable Text",14.5f,FontStyle.Bold);
    MouseDown+=(a,b)=>{ if(b.Button==MouseButtons.Left){ W.ReleaseCapture(); W.SendMessage(Handle,0xA1,(IntPtr)2,IntPtr.Zero); } }; KeyDown+=(a,b)=>{ if(b.KeyCode==Keys.Escape&&!travaille) Close(); };
    FormClosing+=(a,b)=>{ if(travaille&&b.CloseReason==CloseReason.UserClosing) b.Cancel=true; };   // au milieu du travail, Alt + F4 attend la fin
#if ESSAI
    if(Ici.Essai.Oui("loin")){ StartPosition=FormStartPosition.Manual; Location=new Point(-9000,-9000); }
#endif
  }
  protected override bool ShowWithoutActivation { get { return Left<-5000; } }
  int N(double n){ return (int)Math.Round(n*e); }
  Font Police(string nom,float n,FontStyle s){ foreach(var f in new[]{nom,"Segoe UI"}) try{ var p=new Font(f,n*e,s,GraphicsUnit.Pixel); if(p.Name==f) return p; p.Dispose(); }catch{} return new Font(FontFamily.GenericSansSerif,n*e,s,GraphicsUnit.Pixel); }
  public static GraphicsPath Rond(RectangleF r,float c){ var p=new GraphicsPath(); float d=c*2; p.AddArc(r.X,r.Y,d,d,180,90); p.AddArc(r.Right-d,r.Y,d,d,270,90); p.AddArc(r.Right-d,r.Bottom-d,d,d,0,90); p.AddArc(r.X,r.Bottom-d,d,d,90,90); p.CloseFigure(); return p; }
  protected override void OnHandleCreated(EventArgs a){ base.OnHandleCreated(a); int rond=2; W.DwmSetWindowAttribute(Handle,33,ref rond,4); }   // Windows 11 : des coins ronds

  void Ecris(string cle,string phrase){ titre=cle; texte=phrase; AccessibleName=TITRES[cle]+". "+phrase; if(image!=null) image.Dispose(); image=null; while(Controls.Count>0) Controls[0].Dispose(); Invalidate(); }
  // Coopô travaille : le logo bouge, et la barre va doucement jusqu'à p (de 0 à 1)
  public void Avance(string cle,string phrase,double p){ bool deja=travaille; travaille=true; Ecris(cle,phrase); if(!deja) montre=0; vise=p; if(!deja&&IsHandleCreated) AccessibilityNotifyClients(AccessibleEvents.NameChange,-1); Tourne(); }
  public void Vise(double p){ vise=Math.Max(vise,p); }
  public void Fini(){ travaille=false; Close(); }
  // C'est prêt : le logo se dépêche jusqu'à son sourire, puis fait son clin d'œil pendant qu'on lit « C'est prêt ! »
  public async Task Pret(string cle,string phrase){ if(!calme&&travaille){ sourire=new TaskCompletionSource<bool>(); vitesse=2.6; vise=1; await Task.WhenAny(sourire.Task,Task.Delay(1000)); vitesse=.5; } Avance(cle,phrase,1); await Task.Delay(750); }
  // Coopô a une question, ou quelque chose à dire : un ou deux boutons, le premier est vert
  public void Dit(string cle,string phrase,params object[] boutons){ travaille=false; Ecris(cle,phrase); int n=boutons.Length/2, l=n==1?N(200):N(137), x=(ClientSize.Width-(n*l+(n-1)*N(10)))/2;
    for(int i=0;i<n;i++){ var f=(Action)boutons[i*2+1]; var b=new Bouton((string)boutons[i*2],i==0,e){ Font=bouton, Bounds=new Rectangle(x+i*(l+N(10)),N(326),l,N(46)), TabIndex=i }; b.Click+=(o,q)=>f(); Controls.Add(b); if(i==0) ActiveControl=b; } }
  // Une image à chaque rafraîchissement de l'écran, tant qu'elle travaille
  async void Tourne(){ if(tourne) return; tourne=true; var h=Stopwatch.StartNew(); double avant=0; while(travaille&&!IsDisposed){ double ms=h.Elapsed.TotalMilliseconds, d=ms-avant; avant=ms; double ou=temps%Clin.DUREE/Clin.DUREE; temps+=d*vitesse; if(sourire!=null&&ou<=.42&&temps%Clin.DUREE/Clin.DUREE>=.42){ sourire.TrySetResult(true); sourire=null; } montre+=(vise-montre)*(1-Math.Exp(-d/(vise>=1?110:420))); if(vise<.93) vise+=d*.00004; Invalidate(); await Task.Run(()=>{ var t=Stopwatch.StartNew(); if(W.DwmFlush()!=0||t.ElapsedMilliseconds<3) Thread.Sleep(12); }); } tourne=false; }

  // Le titre, mis à la bonne taille une seule fois
  Bitmap Image(){ if(image!=null) return image; using(var s=typeof(Petite).Assembly.GetManifestResourceStream("mot/"+titre)) if(s!=null) using(var o=new Bitmap(s)){ int l=(int)Math.Round(o.Width/4f*e), h=(int)Math.Round(o.Height/4f*e); image=new Bitmap(l,h,PixelFormat.Format32bppPArgb); using(var g=Graphics.FromImage(image)) using(var w=new ImageAttributes()){ w.SetWrapMode(WrapMode.TileFlipXY); g.InterpolationMode=InterpolationMode.HighQualityBicubic; g.PixelOffsetMode=PixelOffsetMode.HighQuality; g.CompositingQuality=CompositingQuality.HighQuality; g.DrawImage(o,new Rectangle(0,0,l,h),0,0,o.Width,o.Height,GraphicsUnit.Pixel,w); } } return image; }
  protected override void OnPaint(PaintEventArgs a){ var g=a.Graphics; int L=ClientSize.Width, y=travaille?N(272):N(206); g.SmoothingMode=SmoothingMode.AntiAlias; g.PixelOffsetMode=PixelOffsetMode.HighQuality;
    if(travaille) Clin.Dessine(g,calme?0:temps,new RectangleF((L-N(208))/2f,N(44),N(208),N(208)),FOND); else Clin.Dessine(g,0,new RectangleF((L-N(168))/2f,N(30),N(168),N(168)),FOND);
    var m=TextFormatFlags.HorizontalCenter|TextFormatFlags.WordBreak|TextFormatFlags.NoPrefix; var i=Image(); if(i!=null) g.DrawImageUnscaled(i,(L-i.Width)/2,y); else using(var f=Police("Segoe UI Variable Display",22,FontStyle.Bold)) TextRenderer.DrawText(g,TITRES[titre],f,new Rectangle(N(10),y,L-N(20),N(34)),Color.White,m);
    TextRenderer.DrawText(g,texte,petit,new Rectangle(N(24),y+N(37),L-N(48),N(72)),GRIS,m);
    if(travaille){ float x=N(80), l=L-2*x, b=N(352), h=N(6), w=(float)(l*Math.Max(0,Math.Min(1,montre))); using(var r=Rond(new RectangleF(x,b,l,h),h/2)) using(var p=new SolidBrush(RAIL)) g.FillPath(p,r); if(w>h) using(var r=Rond(new RectangleF(x,b,w,h),h/2)) using(var p=new SolidBrush(VERT)) g.FillPath(p,r); } }
  protected override void Dispose(bool tout){ travaille=false; if(tout){ if(image!=null) image.Dispose(); petit.Dispose(); bouton.Dispose(); } base.Dispose(tout); }
}
static class Alertes2 { public static Icon Icone(){ using(var s=typeof(Petite).Assembly.GetManifestResourceStream("coopo.ico")) return new Icon(s); } }
}

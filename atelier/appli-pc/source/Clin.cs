/* Coopô pour Windows — Clin.cs
   Le logo qui ouvre les yeux, regarde autour de lui, sourit et fait un clin d'œil : « Coucou », une des ouvertures du site (js/ouverture.js), redessinée avec les mêmes nombres. */
using System;
using System.Drawing;
using System.Drawing.Drawing2D;

namespace Coopo {

static class Clin {
  public const double DUREE=1860;                             // un tour, en millièmes de seconde
  delegate void Dessin(Graphics g,double t,double o);         // t : où on en est dans le tour, de 0 à 100 ; o : de 0 (invisible) à 1
  static Color encre=Color.White, fond=Color.Black;

  /* ---- La trousse ---- */
  // cubic-bezier(.53,0,.24,1) : part doucement, arrive doucement
  static double Courbe(double x){ double b=x; for(int i=0;i<7;i++){ double u=1-b; b=Math.Max(0,Math.Min(1,b-(3*u*u*b*.53+3*u*b*b*.24+b*b*b-x)/(3*u*u*.53+6*u*b*(.24-.53)+3*b*b*(1-.24)))); } return b*b*(3-2*b); }
  static double N(double[] k,int n){ return n<k.Length?k[n]:n==5?N(k,4):n<4?0:1; }
  // Des poses à des moments précis : [moment, x, y, angle, largeur, hauteur, opacité]. Ce qui manque ne change rien (0, 0, 0, 1, comme la largeur, 1).
  static Dessin Bouge(Dessin d,params double[][] k){ return (g,t,o)=>{ int i=0; while(i<k.Length&&k[i][0]<=t) i++; var a=k[Math.Max(0,i-1)]; var b=k[Math.Min(k.Length-1,i)]; double x=b[0]>a[0]?Courbe((t-a[0])/(b[0]-a[0])):0; Func<int,double> v=n=>N(a,n)+(N(b,n)-N(a,n))*x;
      double l=v(4), h=v(5), q=o*v(6); if(q<.004||Math.Abs(l)<.004||Math.Abs(h)<.004) return; var s=g.Save(); g.TranslateTransform((float)v(1),(float)v(2)); g.RotateTransform((float)v(3)); g.ScaleTransform((float)l,(float)h); d(g,t,q); g.Restore(s); }; }
  static Dessin Place(double x,double y,Dessin d){ return (g,t,o)=>{ var s=g.Save(); g.TranslateTransform((float)x,(float)y); d(g,t,o); g.Restore(s); }; }
  static Dessin Tous(params Dessin[] L){ return (g,t,o)=>{ foreach(var d in L) d(g,t,o); }; }
  static Dessin Plein(GraphicsPath p,bool trou){ return (g,t,o)=>{ using(var b=new SolidBrush(Color.FromArgb((int)(255*o),trou?fond:encre))) g.FillPath(b,p); }; }   // un trou : la couleur du fond, par-dessus
  static Dessin Trait(GraphicsPath p,float l,bool trou){ return (g,t,o)=>{ using(var b=new Pen(Color.FromArgb((int)(255*o),trou?fond:encre),l){ StartCap=LineCap.Round, EndCap=LineCap.Round, LineJoin=LineJoin.Round }) g.DrawPath(b,p); }; }
  static GraphicsPath Trace(Action<GraphicsPath> f){ var p=new GraphicsPath(); f(p); return p; }
  static double[] K(params double[] v){ return v; }
  static double[] Rien(double m){ return K(m,0,0,0,.01,.01,0); }

  /* ---- Le dessin ---- */
  static Dessin Oeil(int d){ return Bouge(Plein(Trace(p=>p.AddEllipse(-14.8f,-31,29.6f,62)),true),K(14,0,0,0,.02,.02,0),K(17,d*7,0,0,.7,.75),K(22,d*38,0,0,1.05,1.09),K(26,d*36),K(33,d*36),K(35,d*36,3,0,1.1,.13),K(38,d*36),K(46,d*36),
    K(50,d*36,1,0,1,d>0?.04:1.04,d>0?0:1),K(55,d*36,1,0,1,d>0?.04:1.04,d>0?0:1),K(58,d*36),K(62,d*34,0,0,1,.92),K(65,d*3,0,0,.4,.42),K(66,0,0,0,.01,.01,0)); }
  static Dessin Joie(double x,double y,double a,float l,int j){ return Place(x,y,Bouge(Trait(Trace(p=>p.AddLine(0,0,0,-l)),9,false),Rien(46+j*2),K(50+j*2,0,0,a,1.15),K(54+j*2,3,-4,a,1),K(60+j*2,8,-9,a,.2,.2,0))); }
  static Dessin Fait(){
    var etoile=Bouge(Plein(Logo.Morceau(1),true),K(8),K(13,0,1,8,1.08),K(18,0,0,17,.38,.48),K(20,0,0,0,.001),K(62,0,0,0,.001),K(69,0,0,-9,1.1),K(75,0,0,2,.97),K(81));
    var clin=Place(36,1,Bouge(Trait(Trace(p=>p.AddBezier(-13,5,-4.333f,-5,4.333f,-5,13,5)),9,true),Rien(48),K(50,0,0,0,1.18),K(55,0,0,0,1.18),Rien(58)));
    var sourire=Place(0,29,Bouge(Plein(Trace(p=>{ p.AddBezier(-18,0,-6,.667f,6,.667f,18,0); p.AddBezier(18,0,16,23,-16,23,-18,0); p.CloseFigure(); }),true),Rien(41),K(48,0,0,0,1.07),K(52),K(57),Rien(62)));
    var regard=Bouge(Tous(Oeil(-1),Oeil(1),clin,sourire),K(16),K(22,-12,-4,-2),K(30,-13,-4,-2),K(37,15,-7,2),K(41,14,-7,2),K(47,0,-6,0),K(55,0,-7,-2),K(64));
    var logo=Bouge(Tous(Plein(Logo.Morceau(0),false),etoile,regard),K(7),K(13,0,5,2,1.024,.954),K(21,-7,-3,-8,.967,1.008),K(28,-6,0,-6,.98),K(37,8,-5,8,.972),K(42,5,-2,5,.991),K(48,0,4,-6,1.034,.95),K(53,-2,0,-5,1.005),K(60,0,-3,1,.99,1.022),K(66,0,5,2,1.03,.965),K(73,0,-2,-1,1,1.012),K(79));
    return Tous(logo,Joie(101,-117,37,17,0),Joie(126,-91,69,13,1)); }
  static readonly Dessin COUCOU=Fait();
  // Le dessin tient dans un carré de 360 ; ms : le temps qui passe (0 : le logo, sans bouger)
  public static void Dessine(Graphics g,double ms,RectangleF r,Color f){ fond=f; var s=g.Save(); g.TranslateTransform(r.X+r.Width/2,r.Y+r.Height/2); g.ScaleTransform(r.Width/360*.975f,r.Height/360*.975f); COUCOU(g,ms%DUREE/DUREE*100,1); g.Restore(s); }
}
}

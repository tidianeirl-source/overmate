/* Coopô pour Windows — Alertes.cs
   Les notifications de Windows, l'icône près de l'heure et la pastille de la barre des tâches. */
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security;
using System.Security.Cryptography;
using System.Text;
using System.Windows.Forms;
using Windows.Data.Xml.Dom;
using Windows.UI.Notifications;

namespace Coopo {

/* ---- Une notification : ce que la page a le droit de demander ---- */
sealed class Alerte { public string Titre="", Texte="", Cle="", Va="", Image=""; public bool Appel; }

sealed class Alertes : IDisposable {
  readonly NotifyIcon ic; readonly Action<Action> surPage; string vaBulle=""; bool moderne=true; int nombre=-1; Icon courante;
  readonly Dictionary<string,ToastNotification> ouvertes=new Dictionary<string,ToastNotification>();
  public Action<string,string> Clic;   // (ce qu'on a touché : « ouvre », « repond » ou « refuse », où aller)
  public ToolStripMenuItem Demarrage; public Action Ouvrir, Quitter; public Action<bool> Demarre;

  // surPage : exécuter dans le fil de la fenêtre (Windows répond depuis un autre fil)
  public Alertes(Action<Action> s){ surPage=s; ic=new NotifyIcon{ Text="Coopô" }; Nombre(0);
    var m=new ContextMenuStrip{ ShowImageMargin=false, ShowCheckMargin=true }; var o=new ToolStripMenuItem("Ouvrir Coopô"); o.Font=new Font(o.Font,FontStyle.Bold); o.Click+=(a,b)=>Ouvrir(); m.Items.Add(o); m.Items.Add(new ToolStripSeparator());
    Demarrage=new ToolStripMenuItem("Ouvrir avec Windows"){ CheckOnClick=true }; Demarrage.Click+=(a,b)=>Demarre(Demarrage.Checked); m.Items.Add(Demarrage); var q=new ToolStripMenuItem("Quitter Coopô"); q.Click+=(a,b)=>Quitter(); m.Items.Add(q);
    ic.ContextMenuStrip=m; ic.MouseClick+=(a,b)=>{ if(b.Button==MouseButtons.Left) Ouvrir(); }; ic.BalloonTipClicked+=(a,b)=>Clic("ouvre",vaBulle); ic.Visible=true; }

  /* ---- La pastille : le nombre de messages et de demandes à voir ---- */
  static Icon Dessine(int n,int taille,bool seule){ using(var b=new Bitmap(taille,taille)) { using(var g=Graphics.FromImage(b)){ g.SmoothingMode=SmoothingMode.AntiAlias; g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
        if(!seule){ using(var f=Icone(taille)) g.DrawIcon(f,new Rectangle(0,0,taille,taille)); if(n>0){ float d=taille*.5f; g.CompositingMode=CompositingMode.SourceCopy; g.FillEllipse(Brushes.Transparent,taille-d-1,-1,d+2,d+2); g.CompositingMode=CompositingMode.SourceOver; using(var r=new SolidBrush(Color.FromArgb(239,68,68))) g.FillEllipse(r,taille-d,0,d,d); } }
        else { using(var r=new SolidBrush(Color.FromArgb(229,57,64))) g.FillEllipse(r,0,0,taille-1,taille-1); var t=n>9?"9+":n.ToString(); using(var p=new Font("Segoe UI",taille*(t.Length>1?.5f:.62f),FontStyle.Bold,GraphicsUnit.Pixel)) using(var f=new StringFormat{ Alignment=StringAlignment.Center, LineAlignment=StringAlignment.Center }) g.DrawString(t,p,Brushes.White,new RectangleF(0,taille*.02f,taille,taille),f); } }
      var h=b.GetHicon(); try{ using(var i=Icon.FromHandle(h)) return (Icon)i.Clone(); } finally{ W.DestroyIcon(h); } } }   // la copie a son propre dessin
  public static Icon Icone(int taille){ using(var s=typeof(Alertes).Assembly.GetManifestResourceStream("coopo.ico")) return new Icon(s,taille,taille); }
  public void Nombre(int n){ n=Math.Max(0,Math.Min(999,n)); if(n==nombre) return; bool pareil=nombre>=0&&(n>0)==(nombre>0); nombre=n; ic.Text=n==0?"Coopô":n==1?"Coopô : 1 nouveauté":"Coopô : "+n+" nouveautés"; if(pareil) return;
    var avant=courante; courante=Dessine(n,SystemInformation.SmallIconSize.Width,false); ic.Icon=courante; Jette(avant); }
  static void Jette(Icon i){ if(i!=null) i.Dispose(); }

  [ComImport,Guid("ea1afb91-9e28-4b86-90e9-9e9f8a5eefaf"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IBarre { void HrInit(); void AddTab(IntPtr h); void DeleteTab(IntPtr h); void ActivateTab(IntPtr h); void SetActiveAlt(IntPtr h); void MarkFullscreenWindow(IntPtr h,bool p); void SetProgressValue(IntPtr h,ulong a,ulong b); void SetProgressState(IntPtr h,int f); void RegisterTab(IntPtr a,IntPtr b); void UnregisterTab(IntPtr a); void SetTabOrder(IntPtr a,IntPtr b); void SetTabActive(IntPtr a,IntPtr b,uint r); void ThumbBarAddButtons(IntPtr h,uint n,IntPtr b); void ThumbBarUpdateButtons(IntPtr h,uint n,IntPtr b); void ThumbBarSetImageList(IntPtr h,IntPtr l); void SetOverlayIcon(IntPtr h,IntPtr i,[MarshalAs(UnmanagedType.LPWStr)] string t); }
  IBarre barre; Icon pastille;
  // sur l'icône de la barre des tâches ; à refaire quand la fenêtre revient (Windows l'oublie quand elle est cachée)
  public void Barre(IntPtr fenetre){ try{ if(barre==null){ barre=(IBarre)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("56fdf344-fd6d-11d0-958a-006097c9a090"))); barre.HrInit(); }
      var avant=pastille; pastille=nombre>0?Dessine(nombre,SystemInformation.SmallIconSize.Width,true):null; barre.SetOverlayIcon(fenetre,pastille==null?IntPtr.Zero:pastille.Handle,nombre>0?ic.Text:""); Jette(avant); }catch(Exception e){ Journal.Erreur("pastille",e); } }

  /* ---- Montrer ---- */
  static string X(string s){ return SecurityElement.Escape(new string((s??"").Where(c=>c>=' '||c=='\n').ToArray())); }
  // la photo d'un joueur : la page l'envoie déjà petite, en PNG ; Windows veut un fichier
  static string Fichier(string data){ const string tete="data:image/png;base64,"; if(!data.StartsWith(tete)||data.Length>400000) return ""; byte[] o; try{ o=Convert.FromBase64String(data.Substring(tete.Length)); }catch{ return ""; } if(o.Length<8||o[0]!=0x89||o[1]!=0x50||o[2]!=0x4E||o[3]!=0x47) return "";
    var d=Ici.Cree(Path.Combine(Ici.Donnees,"alertes")); string nom; using(var h=SHA256.Create()) nom=BitConverter.ToString(h.ComputeHash(o),0,10).Replace("-","").ToLowerInvariant()+".png"; var f=Path.Combine(d,nom); if(!File.Exists(f)){ foreach(var v in new DirectoryInfo(d).GetFiles("*.png").OrderByDescending(x=>x.LastWriteTimeUtc).Skip(40)) try{ v.Delete(); }catch{} File.WriteAllBytes(f,o); } return new Uri(f).AbsoluteUri; }
  public void Montre(Alerte a){ if(moderne) try{ Moderne(a); return; }catch(Exception e){ moderne=false; Journal.Erreur("notification",e); }
    vaBulle=a.Va; ic.ShowBalloonTip(6000,a.Titre==""?"Coopô":a.Titre,a.Texte==""?" ":a.Texte,ToolTipIcon.None); }
  void Moderne(Alerte a){ var img=Fichier(a.Image); var s=new StringBuilder();
    s.Append("<toast launch=\"ouvre\"").Append(a.Appel?" scenario=\"incomingCall\"":"").Append("><visual><binding template=\"ToastGeneric\"><text hint-maxLines=\"1\">").Append(X(a.Titre)).Append("</text><text>").Append(X(a.Texte)).Append("</text>");
    if(img!="") s.Append("<image placement=\"appLogoOverride\" src=\"").Append(X(img)).Append("\"/>"); s.Append("</binding></visual>");
    if(a.Appel) s.Append("<actions><action content=\"Répondre\" arguments=\"repond\" activationType=\"foreground\"/><action content=\"Refuser\" arguments=\"refuse\" activationType=\"foreground\"/></actions>");
    s.Append("<audio silent=\"true\"/></toast>");   // Coopô joue déjà ses propres sons
    var x=new XmlDocument(); x.LoadXml(s.ToString()); var t=new ToastNotification(x); var cle=Cle(a.Cle); if(cle!=""){ t.Tag=cle; t.Group="coopo"; } t.ExpirationTime=DateTimeOffset.Now.AddHours(a.Appel?0.02:12);
    t.Activated+=(o,e)=>{ var w=e as ToastActivatedEventArgs; var q=w==null||w.Arguments==""?"ouvre":w.Arguments; surPage(()=>{ ouvertes.Remove(cle); Clic(q,a.Va); }); }; t.Dismissed+=(o,e)=>{ if(e.Reason!=ToastDismissalReason.TimedOut) surPage(()=>ouvertes.Remove(cle)); }; t.Failed+=(o,e)=>Journal.Note("notification refusée par Windows : "+e.ErrorCode.Message);
    var n=ToastNotificationManager.CreateToastNotifier(Programme.AUMID); n.Show(t); ouvertes[cle]=t; if(ouvertes.Count>60) ouvertes.Remove(ouvertes.Keys.First()); }
  static string Cle(string c){ if(c=="") return ""; using(var h=SHA256.Create()) return BitConverter.ToString(h.ComputeHash(Encoding.UTF8.GetBytes(c)),0,16).Replace("-",""); }
  // Le message est lu, l'appel est fini : la notification s'en va
  public void Range(string cle){ var c=Cle(cle); ouvertes.Remove(c); if(!moderne||c=="") return; try{ ToastNotificationManager.History.Remove(c,"coopo",Programme.AUMID); }catch{} }
  public void RangeTout(){ ouvertes.Clear(); if(moderne) try{ ToastNotificationManager.History.Clear(Programme.AUMID); }catch{} }
  // Windows a-t-il coupé les notifications de Coopô ? (« » : tout va bien)
  public string Coupees(){ if(!moderne) return ""; try{ var s=ToastNotificationManager.CreateToastNotifier(Programme.AUMID).Setting; return s==NotificationSetting.Enabled?"":s.ToString(); }catch{ return ""; } }
  public void Dispose(){ ic.Visible=false; ic.Dispose(); }
}
}

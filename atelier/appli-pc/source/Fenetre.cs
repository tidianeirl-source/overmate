/* Coopô pour Windows — Fenetre.cs
   La fenêtre : Coopô, en grand, sans la barre de titre de Windows. Les boutons réduire, agrandir et fermer sont dans Boutons.cs ; la page se laisse attraper par sa barre du haut.
   Dedans, c'est le site en ligne, dans le moteur de Microsoft Edge (WebView2) : les mises à jour du site arrivent donc toutes seules. */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Linq;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace Coopo {

/* Une bande invisible de quelques points, tout en haut : elle sert à agrandir la fenêtre par le haut (la page couvre tout le reste) */
sealed class Bande : NativeWindow { readonly IntPtr mere; int large, haute;
  public Bande(IntPtr m){ mere=m; CreateHandle(new CreateParams{ Parent=m, Style=0x40000000|0x04000000, ExStyle=0x80000 }); W.SetLayeredWindowAttributes(Handle,0,1,2); }
  public void Place(int l,int h,bool vue){ large=l; haute=h; W.SetWindowPos(Handle,IntPtr.Zero,0,0,l,h,(uint)(0x10|(vue?0x40:0x80))); }
  int Ou(){ W.POINT p; W.GetCursorPos(out p); W.ScreenToClient(Handle,ref p); return p.X<haute*2?W.HTTOPLEFT:p.X>large-haute*2?W.HTTOPRIGHT:W.HTTOP; }
  protected override void WndProc(ref Message m){
    if(m.Msg==0x20){ int o=Ou(); W.SetCursor(W.LoadCursor(IntPtr.Zero,o==W.HTTOP?32645:o==W.HTTOPLEFT?32642:32643)); m.Result=(IntPtr)1; return; }
    if(m.Msg==0x201){ W.POINT p; W.GetCursorPos(out p); int o=Ou(); W.ReleaseCapture(); W.SendMessage(mere,0xA1,(IntPtr)o,(IntPtr)((p.Y<<16)|(p.X&0xFFFF))); return; }
    if(m.Msg==0x203){ W.ReleaseCapture(); W.SendMessage(mere,0xA3,(IntPtr)W.HTTOP,IntPtr.Zero); return; }   // double appui : toute la hauteur, comme partout dans Windows
    if(m.Msg==W.WM_ERASEBKGND){ m.Result=(IntPtr)1; return; } base.WndProc(ref m); } }

sealed partial class Fenetre : NativeWindow, IWin32Window {
  public const int LARGE_MIN=1000;   // en dessous, la page passerait à la disposition du téléphone : on la réduit un peu à la place
  readonly Reglages R; readonly Jeux jeux; readonly Alertes alertes; readonly bool discret; bool attend;   // attend : juste après l'installation, la petite fenêtre est encore devant
  CoreWebView2Environment env; CoreWebView2Controller c; CoreWebView2 web; Bande bande; Boutons boutons; W.Evenement devant; IntPtr crochet;
  Color fond=Color.Black, encre=Color.Empty; bool pageVue, tentee, enAppel, couverte, fini, dejaMontree; double zoom=1; Timer tour; int pannes; long pannesDepuis;
  public Fenetre(Reglages r,Jeux j,Alertes a,bool d,bool w){ R=r; jeux=j; alertes=a; discret=d; attend=w; zoom=Math.Max(.7,Math.Min(1.75,R.Reel("zoom",1))); Lis(R.Texte("fond","#000000"),out fond); }
  static bool Lis(string s,out Color c){ c=Color.Black; int v; if(s.Length!=7||s[0]!='#'||!int.TryParse(s.Substring(1),System.Globalization.NumberStyles.HexNumber,null,out v)) return false; c=Color.FromArgb(255,(v>>16)&255,(v>>8)&255,v&255); return true; }
  double Echelle { get { return W.GetDpiForWindow(Handle)/96.0; } }
  int P(double n){ return (int)Math.Round(n*Echelle); }

  /* ---- Ouvrir ---- */
  public void Cree(){ CreateHandle(new CreateParams{ Caption="Coopô", Style=0x00CF0000|0x02000000, ExStyle=0x40000, X=unchecked((int)0x80000000), Y=0, Width=1320, Height=820 });
    W.SendMessage(Handle,W.WM_SETICON,(IntPtr)1,Alertes.Icone(SystemInformation.IconSize.Width).Handle); W.SendMessage(Handle,W.WM_SETICON,(IntPtr)0,Alertes.Icone(SystemInformation.SmallIconSize.Width).Handle);
    var z=Screen.FromHandle(Handle).WorkingArea; int l=Math.Min(P(1320),(int)(z.Width*.94)), h=Math.Min(P(820),(int)(z.Height*.94)); W.SetWindowPos(Handle,IntPtr.Zero,z.X+(z.Width-l)/2,z.Y+(z.Height-h)/2,l,h,0x34);
    Remets(); bande=new Bande(Handle); boutons=new Boutons(Handle); Teinte(); Place();
#if ESSAI
    if(Ici.Essai.Oui("loin")){ int x=(int)Ici.Essai.Nombre("large",1320), y=(int)Ici.Essai.Nombre("haut",820); W.SetWindowPos(Handle,IntPtr.Zero,-9000,-9000,P(x)+2*Cadre(),P(y)+Cadre(),0x14); loin=true; dejaMontree=true; }
#endif
    if(attend) Apres(16000); else if(!discret) Montre();
    devant=(a,b,w,o,k,f,t)=>Voir(); crochet=W.SetWinEventHook(3,3,IntPtr.Zero,devant,0,0,0);
    tour=new Timer{ Interval=10000 }; tour.Tick+=(a,b)=>{ Voir(); Veille(); }; tour.Start(); NetworkChange.NetworkAvailabilityChanged+=(a,b)=>{ if(b.IsAvailable) Dans(()=>{ if(web!=null&&!pageVue&&tentee) Va(); }); };
    Moteur(); }
  // La page est là (ou il n'y a pas internet) : la petite fenêtre peut partir. Si elle ne répond pas, on se montre quand même.
  void Pret(){ if(attend){ Programme.Signe(true); Apres(4000); } }
  void Apres(int ms){ var t=new Timer{ Interval=ms }; t.Tick+=(a,b)=>{ t.Dispose(); if(attend&&!fini) Montre(); }; t.Start(); }
  // La place de la dernière fois. Windows la corrige si l'écran n'est plus là.
  void Remets(){ var o=R.Objet("fenetre"); if(o.Count<5) return; var p=new W.WINDOWPLACEMENT{ montre=W.SW_HIDE }; p.taille=Marshal.SizeOf(p); p.min.X=p.min.Y=p.max.X=p.max.Y=-1; p.normale=new W.RECT{ Left=(int)o.Nombre("g"), Top=(int)o.Nombre("h"), Right=(int)o.Nombre("d"), Bottom=(int)o.Nombre("b") }; if(p.normale.L<400||p.normale.H<300) return;
    var r=Rectangle.FromLTRB(p.normale.Left,p.normale.Top,p.normale.Right,p.normale.Bottom); if(!Screen.AllScreens.Any(s=>{ var i=Rectangle.Intersect(s.Bounds,r); return i.Width>200&&i.Height>120; })) return; W.SetWindowPlacement(Handle,ref p); grande=o.Oui("max"); }
  bool grande;
  void Garde(){ var p=new W.WINDOWPLACEMENT(); p.taille=Marshal.SizeOf(p); if(!W.IsWindowVisible(Handle)||W.IsIconic(Handle)||!W.GetWindowPlacement(Handle,ref p)) return; grande=W.IsZoomed(Handle); R.Met("fenetre",new Dictionary<string,object>{ {"g",p.normale.Left},{"h",p.normale.Top},{"d",p.normale.Right},{"b",p.normale.Bottom},{"max",grande} }); }
  bool loin;   // mes vérifications : hors de l'écran, sans prendre la main
  public void Montre(){ attend=false; if(loin){ W.ShowWindow(Handle,4); Voir(); return; } if(W.IsIconic(Handle)) W.ShowWindow(Handle,W.SW_RESTORE); else if(!W.IsWindowVisible(Handle)) W.ShowWindow(Handle,grande?W.SW_SHOWMAXIMIZED:W.SW_SHOW); W.SetForegroundWindow(Handle); if(!dejaMontree){ dejaMontree=true; Place(); } Voir(); alertes.Barre(Handle); if(c!=null&&pageVue) c.MoveFocus(CoreWebView2MoveFocusReason.Programmatic); }
  void Cache(){ Garde(); W.ShowWindow(Handle,W.SW_HIDE); Voir(); if(!R.Oui("explique",false)){ R.Met("explique",true); alertes.Montre(new Alerte{ Titre="Coopô reste ouvert", Texte="Tu reçois tes messages et tes appels. Pour le quitter : clic droit sur son icône, près de l'heure.", Cle="explique" }); } }
  // Quitter pour de bon : la page dit d'abord aux autres que le joueur est parti (deux secondes au plus)
  public async void Ferme(){ if(fini) return; fini=true; Garde(); W.ShowWindow(Handle,W.SW_HIDE); alertes.RangeTout(); try{ if(pageVue&&web!=null){ adieu=new TaskCompletionSource<bool>(); Dis(new Dictionary<string,object>{ {"t","fin"} }); await Task.WhenAny(adieu.Task,Task.Delay(2000)); } if(c!=null) c.Close(); }catch{} google.Arrete(); if(crochet!=IntPtr.Zero) W.UnhookWinEvent(crochet); alertes.Dispose(); Application.ExitThread(); }
  TaskCompletionSource<bool> adieu;
  public void Dans(Action a){ if(!fini) fil.Post(x=>{ try{ if(!fini) a(); }catch(Exception e){ Journal.Erreur("fenêtre",e); } },null); }
  readonly System.Threading.SynchronizationContext fil=System.Threading.SynchronizationContext.Current;

  /* ---- Le moteur ---- */
  async void Moteur(){ var t=Stopwatch.StartNew(); try{
      env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Ici.Donnees,"navigateur"),new CoreWebView2EnvironmentOptions{ Language="fr", EnableTrackingPrevention=false, AdditionalBrowserArguments="--autoplay-policy=no-user-gesture-required"+Plus() });   // un appel sonne même si on n'a encore touché à rien
      var o=env.CreateCoreWebView2ControllerOptions(); o.ScriptLocale="fr-FR"; c=await env.CreateCoreWebView2ControllerAsync(Handle,o); web=c.CoreWebView2; c.DefaultBackgroundColor=fond; c.AllowExternalDrop=false; c.IsVisible=false;
      var s=web.Settings; s.AreDevToolsEnabled=Programme.ESSAI; s.AreBrowserAcceleratorKeysEnabled=false; s.IsStatusBarEnabled=false; s.IsZoomControlEnabled=false; s.IsPinchZoomEnabled=false; s.IsSwipeNavigationEnabled=false; s.AreHostObjectsAllowed=false; s.IsBuiltInErrorPageEnabled=false; s.IsGeneralAutofillEnabled=false; s.IsPasswordAutosaveEnabled=true; try{ s.IsNonClientRegionSupportEnabled=true; }catch{}
      web.NavigationStarting+=(a,e)=>{ if(ChezNous(e.Uri)||e.Uri.StartsWith("data:text/html",StringComparison.Ordinal)) return; e.Cancel=true; Dehors(e.Uri); };
      web.NewWindowRequested+=(a,e)=>{ e.Handled=true; if(ChezNous(e.Uri)) web.Navigate(e.Uri); else if(e.IsUserInitiated) Dehors(e.Uri); };
      web.PermissionRequested+=(a,e)=>{ Uri u; bool oui=Uri.TryCreate(e.Uri,UriKind.Absolute,out u)&&u.Scheme=="https"&&u.IsDefaultPort&&u.Host==Programme.HOTE&&ChezNous(web.Source)&&(e.PermissionKind==CoreWebView2PermissionKind.Microphone||e.PermissionKind==CoreWebView2PermissionKind.Autoplay); e.State=oui?CoreWebView2PermissionState.Allow:CoreWebView2PermissionState.Deny; e.SavesInProfile=false; e.Handled=true; };   // e.Uri ne donne que le site, sans le dossier : c'est la page ouverte qui dit si on est bien sur Coopô. Le micro ne sert que si le joueur appelle ou enregistre un vocal ; jamais la caméra ni la position
      web.DownloadStarting+=(a,e)=>{ if(!e.DownloadOperation.Uri.StartsWith("data:image/")&&!e.DownloadOperation.Uri.StartsWith("blob:https://"+Programme.HOTE)) e.Cancel=true; };
      web.LaunchingExternalUriScheme+=(a,e)=>e.Cancel=true; web.ContextMenuRequested+=Menu; web.WebMessageReceived+=Recoit; web.DOMContentLoaded+=(a,e)=>{ if(ChezNous(web.Source)) Decouvre(); };
      web.NavigationCompleted+=(a,e)=>{ tentee=true; if(e.IsSuccess){ if(ChezNous(web.Source)) Decouvre(); } else if(e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled) SansReseau(); };
      web.ProcessFailed+=(a,e)=>{ Journal.Note("moteur en panne : "+e.ProcessFailedKind+" "+e.Reason); if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited) Dans(Recommence); else if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited||e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessUnresponsive) Dans(()=>{ if(Encore()) web.Reload(); }); };
      c.AcceleratorKeyPressed+=Touche; await web.AddScriptToExecuteOnDocumentCreatedAsync(Marque());
#if ESSAI
      Essai();
#endif
      Place(); Voir(); Journal.Note("moteur "+env.BrowserVersionString+" prêt en "+t.ElapsedMilliseconds+" ms"); Va(); }
    catch(WebView2RuntimeNotFoundException){ Programme.SansMoteur(this); }
    catch(Exception e){ Journal.Erreur("moteur",e); if(fini) return; if(Encore()){ await Task.Delay(700); Recommence(); } else Programme.Panne(this); } }
  bool Encore(){ if(Ici.Maintenant-pannesDepuis>120000){ pannes=0; pannesDepuis=Ici.Maintenant; } return ++pannes<=4; }
  void Recommence(){ if(fini) return; try{ if(c!=null) c.Close(); }catch{} c=null; web=null; pageVue=false; W.InvalidateRect(Handle,IntPtr.Zero,true); Moteur(); }
  public void Relance(){ pannes=0; Recommence(); }
  void Va(){ web.Navigate(Programme.SITE+Programme.PAGE+"#/accueil"); }
  static bool ChezNous(string u){ Uri x; return Uri.TryCreate(u,UriKind.Absolute,out x)&&x.Scheme=="https"&&x.IsDefaultPort&&x.Host==Programme.HOTE&&x.AbsolutePath.StartsWith("/overmate/",StringComparison.Ordinal)&&!x.AbsolutePath.StartsWith("/overmate/pc/",StringComparison.Ordinal); }
  // Tout ce qui n'est pas Coopô s'ouvre dans le navigateur du joueur : le paiement, les liens
  static void Dehors(string u){ Uri x; if(!Uri.TryCreate(u,UriKind.Absolute,out x)||(x.Scheme!="https"&&x.Scheme!="http")) return;
#if ESSAI
    if(Ici.Essai.Oui("sansnavigateur")){ File.AppendAllText(Path.Combine(Ici.Donnees,"dehors.txt"),x.AbsoluteUri+"\n"); return; }
#endif
    try{ using(Process.Start(new ProcessStartInfo(x.AbsoluteUri){ UseShellExecute=true })){} }catch(Exception e){ Journal.Erreur("lien",e); } }
  // La toute première fois, sans internet : rien n'est encore gardé sur le PC. Dès que le réseau revient, Coopô s'ouvre tout seul.
  void SansReseau(){ pageVue=false; bool noir=fond.GetBrightness()<.5; web.NavigateToString("<!doctype html><html lang=\"fr\"><meta charset=\"utf-8\"><title>Coopô</title><style>html,body{height:100%;margin:0;background:"+ColorTranslator.ToHtml(fond)+";color:"+(noir?"#F4F4F6":"#111114")+";font:16px/1.5 'Segoe UI Variable Text','Segoe UI',sans-serif}body{display:grid;place-items:center;text-align:center}h1{font-size:26px;margin:0 0 6px}p{margin:0 0 22px;opacity:.75}a{display:inline-block;padding:13px 26px;border-radius:14px;background:#D4FF3F;color:#111;font-weight:600;text-decoration:none}</style><div><h1>Pas de connexion internet</h1><p>Coopô s'ouvre dès qu'elle revient.</p><a href=\""+Programme.SITE+Programme.PAGE+"#/accueil\">Réessayer</a></div>"); c.Bounds=Zone(); Pret(); }

  /* ---- Placer la page ---- */
  Rectangle Zone(){ W.RECT r; W.GetClientRect(Handle,out r); return new Rectangle(0,0,Math.Max(1,r.L),Math.Max(1,r.H)); }
  // Tant que la page n'est pas dessinée, elle attend juste sous le bord de la fenêtre : le logo reste visible et rien ne clignote
  void Place(){ if(W.IsIconic(Handle)) return; var z=Zone(); bool max=W.IsZoomed(Handle); if(bande!=null){ bande.Place(z.Width,P(5),!max&&pageVue); boutons.Place(z.Width,Echelle,max); } if(c==null) return; double l=z.Width/Echelle, f=l<LARGE_MIN?Math.Max(.6,l/LARGE_MIN):1; f=Math.Round(l/(f*zoom)<LARGE_MIN?l/LARGE_MIN:f*zoom,3);
    c.SetBoundsAndZoomFactor(pageVue?z:new Rectangle(0,z.Height+20,z.Width,z.Height),f=Math.Max(.5,f)); double b=Math.Ceiling(Boutons.LARGE/f); if(max!=etaitMax||b!=boutonsPage){ etaitMax=max; boutonsPage=b; Dis(new Dictionary<string,object>{ {"t","fen"},{"max",max},{"boutons",b} }); } }
  bool etaitMax; double boutonsPage=Boutons.LARGE;   // la place des trois boutons, mesurée en points de la page (elle peut être réduite ou agrandie)
  bool dite;
  void Decouvre(){ if(pageVue) return; pageVue=true; if(!dite){ dite=true; Journal.Note("page là, "+(int)(DateTime.Now-Process.GetCurrentProcess().StartTime).TotalMilliseconds+" ms après le départ"); } Place(); W.SetWindowPos(bande.Handle,IntPtr.Zero,0,0,0,0,0x13); boutons.Devant(); if(W.GetForegroundWindow()==Handle) c.MoveFocus(CoreWebView2MoveFocusReason.Programmatic); Pret(); }
  // Cachée, réduite, ou derrière un jeu en plein écran : la page se met au repos, et laisse la carte graphique au jeu
  // Derrière la petite fenêtre de l'installation (attend), elle se prépare à pleine vitesse
  void Voir(){ if(fini) return; couverte=Couverte(); bool vue=attend||W.IsWindowVisible(Handle)&&!W.IsIconic(Handle)&&!couverte; if(c!=null&&web!=null&&c.IsVisible!=vue){ c.IsVisible=vue; try{ web.MemoryUsageTargetLevel=vue||enAppel?CoreWebView2MemoryUsageTargetLevel.Normal:CoreWebView2MemoryUsageTargetLevel.Low; }catch{} } }
  bool Couverte(){ var h=W.GetForegroundWindow(); if(h==IntPtr.Zero||h==Handle||W.IsIconic(h)) return false; W.RECT r, m; if(!W.GetWindowRect(h,out r)||!W.GetWindowRect(Handle,out m)) return false; var e=Screen.FromHandle(h).Bounds; if(r.Left>e.Left||r.Top>e.Top||r.Right<e.Right||r.Bottom<e.Bottom) return false; var k=W.Classe(h); if(k=="WorkerW"||k=="Progman"||k.StartsWith("Windows.UI.")||k=="XamlExplorerHostIslandWindow") return false;   // le bureau, le menu Démarrer, Alt + Tab
    int b=P(9); return m.Left>=e.Left-b&&m.Top>=e.Top-b&&m.Right<=e.Right+b&&m.Bottom<=e.Bottom+b; }
  void Zoome(int sens){ var pas=new[]{ .8,.9,1,1.1,1.25,1.5 }; if(sens==0) zoom=1; else zoom=sens>0?pas.FirstOrDefault(x=>x>zoom+.01):pas.LastOrDefault(x=>x<zoom-.01); if(zoom<.5) zoom=sens>0?1.5:.8; R.Met("zoom",zoom); Place(); }
  void Touche(object a,CoreWebView2AcceleratorKeyPressedEventArgs e){ if(e.KeyEventKind!=CoreWebView2KeyEventKind.KeyDown&&e.KeyEventKind!=CoreWebView2KeyEventKind.SystemKeyDown) return; bool ctrl=(Control.ModifierKeys&Keys.Control)!=0, alt=(Control.ModifierKeys&Keys.Alt)!=0; var k=(Keys)e.VirtualKey;
    if(ctrl&&!alt&&(k==Keys.Oemplus||k==Keys.Add)) Zoome(1); else if(ctrl&&!alt&&(k==Keys.OemMinus||k==Keys.Subtract)) Zoome(-1); else if(ctrl&&!alt&&(k==Keys.D0||k==Keys.NumPad0)) Zoome(0); else if(k==Keys.F5||ctrl&&!alt&&k==Keys.R) web.Reload(); else return; e.Handled=true; }
  // Le clic droit de la page (couper, copier, coller, enregistrer une image) sans les outils de navigateur
  static readonly HashSet<string> MENU=new HashSet<string>{ "undo","redo","cut","copy","paste","selectAll","copyImage","saveImageAs","spellcheck","emoji" };
  static void Menu(object a,CoreWebView2ContextMenuRequestedEventArgs e){ var L=e.MenuItems; for(int i=L.Count-1;i>=0;i--){ var x=L[i]; if(x.Kind!=CoreWebView2ContextMenuItemKind.Separator&&!MENU.Contains(x.Name)&&!(e.ContextMenuTarget.IsEditable&&x.CommandId>=0&&x.Name=="other")) L.RemoveAt(i); } while(L.Count>0&&L[0].Kind==CoreWebView2ContextMenuItemKind.Separator) L.RemoveAt(0); while(L.Count>0&&L[L.Count-1].Kind==CoreWebView2ContextMenuItemKind.Separator) L.RemoveAt(L.Count-1); if(L.Count==0) e.Handled=true; }

  /* ---- Les messages de Windows ---- */
  void Teinte(){ int noir=fond.GetBrightness()<.5?1:0, bord=fond.R|(fond.G<<8)|(fond.B<<16); W.DwmSetWindowAttribute(Handle,20,ref noir,4); W.DwmSetWindowAttribute(Handle,35,ref bord,4); boutons.Encre(encre==Color.Empty?(noir==1?Color.White:Color.FromArgb(17,17,20)):encre); if(c!=null) c.DefaultBackgroundColor=fond; if(!pageVue) W.InvalidateRect(Handle,IntPtr.Zero,false); }
  int Cadre(){ uint d=W.GetDpiForWindow(Handle); return W.GetSystemMetricsForDpi(33,d)+W.GetSystemMetricsForDpi(92,d); }
  static bool BarreCachee(){ var a=new W.APPBARDATA(); a.taille=Marshal.SizeOf(a); return ((long)W.SHAppBarMessage(4,ref a)&1)!=0; }
  protected override void WndProc(ref Message m){ switch(m.Msg){
      case W.WM_NCCALCSIZE: if(m.WParam!=IntPtr.Zero){ var r=(W.RECT)Marshal.PtrToStructure(m.LParam,typeof(W.RECT)); int haut=r.Top; base.WndProc(ref m); r=(W.RECT)Marshal.PtrToStructure(m.LParam,typeof(W.RECT)); r.Top=haut; if(W.IsZoomed(Handle)){ r.Top+=Cadre(); if(BarreCachee()) r.Bottom-=2; } Marshal.StructureToPtr(r,m.LParam,false); m.Result=IntPtr.Zero; return; } break;   // pas de barre de titre : la page monte jusqu'en haut
      case W.WM_NCHITTEST: base.WndProc(ref m); if((int)m.Result==W.HTCLIENT){ var p=new W.POINT{ X=(short)((long)m.LParam&0xFFFF), Y=(short)(((long)m.LParam>>16)&0xFFFF) }; W.ScreenToClient(Handle,ref p); if(p.Y<P(5)&&!W.IsZoomed(Handle)) m.Result=(IntPtr)W.HTTOP; else if(p.Y<P(56)) m.Result=(IntPtr)2; } return;
      case W.WM_ERASEBKGND: m.Result=(IntPtr)1; return;
      case W.WM_PAINT: Peins(); m.Result=IntPtr.Zero; return;
      case W.WM_GETMINMAXINFO: { var i=(W.MINMAXINFO)Marshal.PtrToStructure(m.LParam,typeof(W.MINMAXINFO)); var z=Screen.FromHandle(Handle).WorkingArea; i.MinSuivi.X=Math.Min(P(900),z.Width); i.MinSuivi.Y=Math.Min(P(560),z.Height); Marshal.StructureToPtr(i,m.LParam,false); m.Result=IntPtr.Zero; return; }
      case W.WM_SIZE: base.WndProc(ref m); if((int)m.WParam!=1) Place(); Voir(); if(!pageVue) W.InvalidateRect(Handle,IntPtr.Zero,false); return;
      case W.WM_MOVE: case W.WM_MOVING: base.WndProc(ref m); if(c!=null) c.NotifyParentWindowPositionChanged(); return;
      case 0x232: Garde(); break;
      case W.WM_DPICHANGED: { var r=(W.RECT)Marshal.PtrToStructure(m.LParam,typeof(W.RECT)); W.SetWindowPos(Handle,IntPtr.Zero,r.Left,r.Top,r.L,r.H,0x14); Place(); m.Result=IntPtr.Zero; return; }
      case W.WM_ACTIVATE: base.WndProc(ref m); { bool actif=((long)m.WParam&0xFFFF)!=0; Voir(); if(actif&&c!=null&&pageVue&&!W.IsIconic(Handle)) try{ c.MoveFocus(CoreWebView2MoveFocusReason.Programmatic); }catch{} Dis(new Dictionary<string,object>{ {"t","fen"},{"actif",actif} }); } return;
      case W.WM_SETFOCUS: if(c!=null&&pageVue) try{ c.MoveFocus(CoreWebView2MoveFocusReason.Programmatic); }catch{} break;
      case W.WM_CLOSE: if(R.Oui("reste",true)) Cache(); else Ferme(); return;
      case W.WM_QUERYENDSESSION: Garde(); m.Result=(IntPtr)1; return;
      case W.WM_ENDSESSION: if(m.WParam!=IntPtr.Zero){ Dis(new Dictionary<string,object>{ {"t","fin"} }); } break; }
    base.WndProc(ref m); }
  // Avant la page : le logo, sur la couleur du thème du joueur
  void Peins(){ W.PAINTSTRUCT p; var h=W.BeginPaint(Handle,out p); try{ var z=Zone(); using(var b=new Bitmap(z.Width,z.Height)){ using(var g=Graphics.FromImage(b)){ g.Clear(fond); g.SmoothingMode=SmoothingMode.AntiAlias; bool noir=fond.GetBrightness()<.5; using(var l=Logo.Trace(z.Width/2f,z.Height/2f-P(6),P(92))) using(var q=new SolidBrush(noir?Color.White:Color.FromArgb(17,17,20))) g.FillPath(q,l); } using(var g=Graphics.FromHdc(h)) g.DrawImageUnscaled(b,0,0); } } finally{ W.EndPaint(Handle,ref p); } }
}
}

/* Coopô pour Windows — Programme.cs
   Le départ. Le même fichier installe Coopô (quand on l'ouvre depuis les téléchargements), l'ouvre, le met à jour et le désinstalle. */
using System;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

[assembly: AssemblyTitle("Coopô")]
[assembly: AssemblyProduct("Coopô")]
[assembly: AssemblyCompany("Coopô")]
[assembly: AssemblyDescription("Coopô")]
[assembly: AssemblyCopyright("© 2026 Coopô")]
[assembly: System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.7.2",FrameworkDisplayName=".NET Framework 4.7.2")]

namespace Coopo {

static partial class Programme {
  public const string HOTE="tidianeirl-source.github.io", SITE="https://"+HOTE+"/overmate/";
#if ESSAI
  public const bool ESSAI=true; public const string CODE="CoopoEssai", AUMID="Coopo.Essai", PAGE="index.html";
#else
  public const bool ESSAI=false; public const string CODE="Coopo", AUMID="Coopo.PC", PAGE="";
#endif

  [STAThread] static int Main(string[] a){ W.SetCurrentProcessExplicitAppUserModelID(AUMID); Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
    Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException); Application.ThreadException+=(s,e)=>Journal.Erreur("imprévu",e.Exception); AppDomain.CurrentDomain.UnhandledException+=(s,e)=>Journal.Erreur("arrêt imprévu",e.ExceptionObject as Exception??new Exception("?")); TaskScheduler.UnobservedTaskException+=(s,e)=>{ Journal.Erreur("tâche",e.Exception.GetBaseException()); e.SetObserved(); };
    WindowsFormsSynchronizationContext.AutoInstall=false; SynchronizationContext.SetSynchronizationContext(new WindowsFormsSynchronizationContext());   // la suite d'une attente revient toujours dans le fil de la fenêtre
#if ESSAI
    if(a.Length>1&&a[0]=="--voir") return Voir(a[1]);
#endif
    if(a.Contains("--desinstaller")) return Desinstalle(); if(Coopo.Installe.AFaire) return Installation(a.Contains("--maj")); return Appli(a.Contains("--discret"),a.Contains("--attends")); }

#if ESSAI
  // Pour regarder la petite fenêtre, hors de l'écran, sans rien installer
  static int Voir(string quoi){ var p=new Petite(){ StartPosition=FormStartPosition.Manual, Location=new System.Drawing.Point(-9000,-9000) }; Action rien=()=>{}; var f=new System.Windows.Forms.Timer{ Interval=9000 }; f.Tick+=(x,y)=>Environment.Exit(0); f.Start();
    p.Shown+=(x,y)=>{ if(quoi=="installe") p.Avance("installe",ATTENDS,.6); else if(quoi=="pret"){ p.Avance("installe",ATTENDS,.9); p.Avance("pret","Coopô s'ouvre.",1); } else if(quoi=="enleve") p.Dit("enleve",ENLEVE,"Garder Coopô",rien,"Désinstaller",rien); else if(quoi=="outil") p.Dit("outil",OUTIL,"L'installer",rien,"Quitter",rien); else if(quoi=="fait") p.Dit("fait","À bientôt sur Coopô.","Fermer",rien); else if(quoi=="panne") p.Dit("panne",PANNE,"Réessayer",rien,"Quitter",rien); else p.Dit("rate",PLACE,"Réessayer",rien,"Fermer",rien); };
    Application.Run(p); return 0; }
#endif
  const string ATTENDS="Quelques secondes, et c'est parti.", ENLEVE="Ton compte, tes mates et tes achats restent en ligne : tu les retrouves en te reconnectant.", OUTIL="Coopô a besoin de « WebView2 », un petit programme gratuit de Microsoft. Il s'installe une seule fois.", PANNE="Redémarre ton PC, puis réessaie. Tes messages et ton compte ne risquent rien.", PLACE="Vérifie qu'il reste de la place sur ton PC, puis réessaie.";

  /* ---- Coopô ---- */
  static int Appli(bool discret,bool attend){ bool neuf; using(var seul=new Mutex(true,@"Local\"+CODE,out neuf)){ if(!neuf){ W.AllowSetForegroundWindow(-1); Tuyau.Dit(discret?"":"montre"); Signe(true); return 0; }   // déjà ouvert : on montre sa fenêtre
      var d=AppDomain.CurrentDomain.BaseDirectory; Coopo.Installe.Menage(); Coopo.Installe.Deballe(d,true); Coopo.Installe.Numero(); Ouvre(d,discret,attend); GC.KeepAlive(seul); } return 0; }
  [MethodImpl(MethodImplOptions.NoInlining)] static void Ouvre(string d,bool discret,bool attend){ var x=RuntimeInformation.ProcessArchitecture; CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(d,x==Architecture.Arm64?"arm64":x==Architecture.X86?"x86":"x64"));
    var r=new Reglages(); var fil=SynchronizationContext.Current; var al=new Alertes(f=>fil.Post(z=>f(),null)); var j=new Jeux(r); var w=new Fenetre(r,j,al,discret,attend); al.Ouvrir=w.Montre; al.Quitter=w.Ferme; al.Demarre=oui=>{ Demarrage.Met(oui); al.Demarrage.Checked=Demarrage.Oui; }; al.Demarrage.Checked=Demarrage.Oui;
    w.Branche(); w.Cree(); Tuyau.Ecoute(m=>{ if(m=="montre") w.Dans(w.Montre); else if(m=="ferme") w.Dans(w.Ferme); }); Maj.Surveille(); Application.Run(); }

  // Il manque le moteur de Microsoft (rare : seulement sur un vieux Windows 10). On envoie sur la page officielle, et Coopô s'ouvre dès qu'il est là.
  public static void SansMoteur(Fenetre w){ Signe(false); var p=new Petite(); var t=new System.Windows.Forms.Timer{ Interval=2000 }; Action va=()=>{ using(Process.Start(new ProcessStartInfo("https://go.microsoft.com/fwlink/p/?LinkId=2124703"){ UseShellExecute=true })){} p.Dit("presque","Ouvre le fichier de Microsoft qui vient d'arriver dans tes téléchargements. Coopô s'ouvre dès que c'est fini."); };
    p.Dit("outil",OUTIL,"L'installer",va,"Quitter",(Action)w.Ferme); t.Tick+=(a,b)=>{ try{ if(string.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString(null))) return; }catch{ return; } t.Stop(); p.Close(); w.Relance(); }; t.Start(); p.Show(); p.Activate(); }
  public static void Panne(Fenetre w){ Signe(false); var p=new Petite(); p.Dit("panne",PANNE,"Réessayer",(Action)(()=>{ p.Close(); w.Relance(); }),"Quitter",(Action)w.Ferme); p.Show(); p.Activate(); }

  /* ---- Juste après l'installation ----
     La petite fenêtre reste jusqu'à ce que Coopô soit prêt : la grande se charge, cachée, puis fait signe. La petite dit « C'est prêt ! », et lui laisse la place. */
  const string PRET=@"Local\"+CODE+"-pret", SOUCI=@"Local\"+CODE+"-souci";
  public static void Signe(bool pret){ try{ EventWaitHandle s; if(EventWaitHandle.TryOpenExisting(pret?PRET:SOUCI,out s)) using(s) s.Set(); }catch{} }

  /* ---- Installer, mettre à jour ---- */
  static int Installation(bool maj){ if(!maj&&Ouvert()&&!Neuf()){ W.AllowSetForegroundWindow(-1); Tuyau.Dit("montre"); return 0; }   // le même Coopô est déjà ouvert : on le montre, c'est tout
    using(var p=new Petite()) using(var pret=new EventWaitHandle(false,EventResetMode.ManualReset,PRET)) using(var souci=new EventWaitHandle(false,EventResetMode.ManualReset,SOUCI)){ Action va=null; va=async()=>{ var h=Stopwatch.StartNew(); string rate=""; int reponse=0; pret.Reset(); souci.Reset(); p.Avance(maj?"maj":"installe",maj?"Quelques secondes, et tu retrouves tout.":ATTENDS,.2);
        await Task.Run(()=>{ try{ Arrete(); p.Vise(.35); if(!Plus()) Coopo.Installe.Fait(maj); p.Vise(.6); Process x; using(x=Process.Start(new ProcessStartInfo(Coopo.Installe.Exe,"--attends"){ UseShellExecute=false })){ for(int i=0;i<75&&(reponse=WaitHandle.WaitAny(new WaitHandle[]{pret,souci},200))==WaitHandle.WaitTimeout;i++) if(x.HasExited&&x.ExitCode!=0) throw new InvalidOperationException("Coopô s'est arrêté : "+x.ExitCode); } }
          catch(Exception e){ Journal.Erreur("installation",e); rate=e is UnauthorizedAccessException?"Windows ou ton antivirus a refusé. Réessaie, ou autorise Coopô.":e is InvalidOperationException?PANNE:PLACE; } });
        if(rate!=""){ p.Dit("rate",rate,"Réessayer",va,"Fermer",(Action)p.Close); return; } if(reponse==1){ p.Fini(); return; }
        int reste=1700-(int)h.ElapsedMilliseconds; if(reste>0) await Task.Delay(reste); await p.Pret("pret","Coopô s'ouvre."); W.AllowSetForegroundWindow(-1); await Task.Run(()=>Tuyau.Dit("montre")); await Task.Delay(200); p.Fini(); };
      p.Shown+=(a,b)=>va(); Application.Run(p); } return 0; }
  // Une version plus récente est déjà là : on ouvre celle-là
  static string Installee { get { try{ return File.Exists(Coopo.Installe.Exe)?FileVersionInfo.GetVersionInfo(Coopo.Installe.Exe).ProductVersion:""; }catch{ return ""; } } }
  static bool Plus(){ return Maj.Neuve(Installee,VERSION); }
  static bool Neuf(){ var v=Installee; return v==""||Maj.Neuve(VERSION,v); }
  static bool Ouvert(){ Mutex m; if(!Mutex.TryOpenExisting(@"Local\"+CODE,out m)) return false; m.Dispose(); return true; }
  // Coopô est ouvert : on lui demande de se fermer, puis on attend
  static void Arrete(){ if(!Ouvert()) return; Tuyau.Dit("ferme"); for(int i=0;i<40&&Ouvert();i++) Thread.Sleep(200); if(!Ouvert()) return;
    foreach(var x in Process.GetProcessesByName("Coopo")) using(x) try{ if(string.Equals(W.Chemin((uint)x.Id),Coopo.Installe.Exe,StringComparison.OrdinalIgnoreCase)){ x.Kill(); x.WaitForExit(3000); } }catch{} }

  static int Desinstalle(){ using(var p=new Petite()){ p.Dit("enleve",ENLEVE,"Garder Coopô",(Action)p.Close,"Désinstaller",(Action)(async()=>{ p.Avance("range","Quelques secondes, et c'est fini.",.5); var h=Stopwatch.StartNew(); await Task.Run(()=>{ try{ Arrete(); Thread.Sleep(600); p.Vise(.8); Coopo.Installe.Enleve(); }catch(Exception e){ Journal.Erreur("désinstallation",e); } }); int reste=1500-(int)h.ElapsedMilliseconds; if(reste>0) await Task.Delay(reste); p.Dit("fait","À bientôt sur Coopô.","Fermer",(Action)p.Close); })); Application.Run(p); } return 0; }
}

/* Une seule fenêtre de Coopô à la fois : la deuxième prévient la première, puis s'en va */
static class Tuyau { static string Nom { get { return Programme.CODE+"-"+WindowsIdentity.GetCurrent().User.Value; } }
  public static void Ecoute(Action<string> f){ Task.Run(()=>{ while(true) try{ using(var s=new NamedPipeServerStream(Nom,PipeDirection.In,1)){ s.WaitForConnection(); using(var r=new StreamReader(s)) f((r.ReadLine()??"").Trim()); } }catch(Exception){ Thread.Sleep(1000); } }); }
  public static void Dit(string m){ if(m=="") return; try{ using(var c=new NamedPipeClientStream(".",Nom,PipeDirection.Out)){ c.Connect(1500); using(var w=new StreamWriter(c)) w.WriteLine(m); } }catch{} } }
}

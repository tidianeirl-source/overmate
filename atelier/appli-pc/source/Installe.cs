/* Coopô pour Windows — Installe.cs
   Installer, mettre à jour, désinstaller. Un seul fichier fait tout : téléchargé, il se range dans le dossier du joueur (sans mot de passe d'administrateur), puis s'ouvre.
   Où : %LOCALAPPDATA%\Programs\Coopo pour le programme, %LOCALAPPDATA%\Coopo pour la connexion et les réglages. */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Win32;

namespace Coopo {

/* ---- Les raccourcis (menu Démarrer, bureau) ---- */
static class Raccourci {
  [ComImport,Guid("00021401-0000-0000-C000-000000000046")] class Lien { }
  [ComImport,InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("000214F9-0000-0000-C000-000000000046")] interface ILien {
    void GetPath([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder f,int n,IntPtr d,uint q); void GetIDList(out IntPtr p); void SetIDList(IntPtr p); void GetDescription([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder s,int n); void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string s); void GetWorkingDirectory([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder s,int n); void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string s); void GetArguments([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder s,int n); void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string s); void GetHotkey(out short k); void SetHotkey(short k); void GetShowCmd(out int c); void SetShowCmd(int c); void GetIconLocation([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder s,int n,out int i); void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string s,int i); void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string s,uint r); void Resolve(IntPtr h,uint f); void SetPath([MarshalAs(UnmanagedType.LPWStr)] string f); }
  [StructLayout(LayoutKind.Sequential,Pack=4)] struct Cle { public Guid g; public uint n; }
  [StructLayout(LayoutKind.Sequential)] struct Valeur { public ushort type,a,b,c; public IntPtr p,q; }
  [ComImport,InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99")] interface IValeurs { void GetCount(out uint n); void GetAt(uint i,out Cle k); void GetValue(ref Cle k,out Valeur v); void SetValue(ref Cle k,ref Valeur v); void Commit(); }
  public static void Cree(string lnk,string exe,string description,string numero){ Directory.CreateDirectory(Path.GetDirectoryName(lnk)); var l=(ILien)new Lien(); l.SetPath(exe); l.SetWorkingDirectory(Path.GetDirectoryName(exe)); l.SetDescription(description); l.SetIconLocation(exe,0);
    var k=new Cle{ g=new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"), n=5 }; var v=new Valeur{ type=31, p=Marshal.StringToCoTaskMemUni(numero) }; try{ var s=(IValeurs)l; s.SetValue(ref k,ref v); s.Commit(); } finally{ Marshal.FreeCoTaskMem(v.p); } ((IPersistFile)l).Save(lnk,true); }   // le numéro relie les notifications à Coopô
  public static string Cible(string lnk){ var l=(ILien)new Lien(); ((IPersistFile)l).Load(lnk,0); var s=new StringBuilder(1024); l.GetPath(s,s.Capacity,IntPtr.Zero,0); return s.ToString(); }
}

/* ---- Ouvrir Coopô avec Windows (éteint tant que le joueur ne l'allume pas) ---- */
static class Demarrage { const string CLE=@"Software\Microsoft\Windows\CurrentVersion\Run";
  public static bool Oui { get { try{ using(var k=Registry.CurrentUser.OpenSubKey(CLE)) return k!=null&&k.GetValue(Programme.CODE)!=null; }catch{ return false; } } }
  public static void Met(bool oui){ using(var k=Registry.CurrentUser.CreateSubKey(CLE)) if(oui) k.SetValue(Programme.CODE,"\""+Assembly.GetExecutingAssembly().Location+"\" --discret"); else k.DeleteValue(Programme.CODE,false); } }

static class Installe {
#if ESSAI
  // L'installateur d'essai : à côté du vrai Coopô, sous un autre nom. essai.json peut choisir d'autres dossiers, pour mes vérifications.
  public const string NOM="Coopo essai", TITRE="Coopô (essai)"; static string Choix(string k,string sinon){ var v=Ici.Essai.Texte(k); return v==""?sinon:v; } static bool Sec { get { return Ici.Essai.Oui("sec"); } }
  public static bool AFaire { get { return Ici.Essai.Oui("installe")&&!Faite; } }
#else
  public const string NOM="Coopo", TITRE="Coopô"; static string Choix(string k,string sinon){ return sinon; } const bool Sec=false;
  public static bool AFaire { get { return !Faite; } }
#endif
  public static string Dossier { get { return Choix("dossier",Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs",NOM)); } }
  public static string Exe { get { return Path.Combine(Dossier,"Coopo.exe"); } }
  static string Moi { get { return Assembly.GetExecutingAssembly().Location; } }
  public static bool Faite { get { return string.Equals(Path.GetFullPath(Moi),Path.GetFullPath(Exe),StringComparison.OrdinalIgnoreCase); } }
  static string Menu { get { return Path.Combine(Choix("menu",Environment.GetFolderPath(Environment.SpecialFolder.Programs)),TITRE+".lnk"); } }
  static string Bureau { get { return Path.Combine(Choix("bureau",Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory)),TITRE+".lnk"); } }
  const string FICHE=@"Software\Microsoft\Windows\CurrentVersion\Uninstall\"+Programme.CODE;

  // Les fichiers rangés dans le programme : le lien avec le moteur de Microsoft Edge, et sa licence
  public static void Deballe(string d,bool vite=false){ var a=Assembly.GetExecutingAssembly(); foreach(var n in a.GetManifestResourceNames().Where(x=>x.StartsWith("fichier/"))){ var f=Path.Combine(d,n.Substring(8).Replace('/','\\')); Directory.CreateDirectory(Path.GetDirectoryName(f)); using(var s=a.GetManifestResourceStream(n)){ var i=new FileInfo(f); if(i.Exists&&i.Length==s.Length&&(vite||Pareil(s,f))) continue; s.Position=0; Pose(f,t=>{ using(var o=File.Create(t)) s.CopyTo(o); }); } } }
  static bool Pareil(Stream s,string f){ using(var h=SHA256.Create()) using(var o=File.OpenRead(f)) return h.ComputeHash(s).SequenceEqual(h.ComputeHash(o)); }
  // Un fichier encore ouvert ne s'écrase pas, mais il se renomme : l'ancien part au prochain démarrage
  static void Pose(string f,Action<string> ecrit){ var n=f+".neuf"; ecrit(n); if(File.Exists(f)) try{ File.Delete(f); }catch{ File.Move(f,f+"."+DateTime.Now.Ticks+".vieux"); } File.Move(n,f); }
  public static void Menage(){ Action<string,string,SearchOption> vide=(d,m,o)=>{ try{ foreach(var f in Directory.GetFiles(d,m,o)) try{ File.Delete(f); }catch{} }catch{} }; vide(Dossier,"*.vieux",SearchOption.AllDirectories); Task.Run(()=>vide(Path.GetTempPath(),"Coopo-*.vieux",SearchOption.TopDirectoryOnly)); }   // et ce qu'une ancienne désinstallation a laissé dans les fichiers temporaires

  public static void Fait(bool maj){ bool premiere=!File.Exists(Exe); Directory.CreateDirectory(Dossier); Pose(Exe,t=>File.WriteAllBytes(t,File.ReadAllBytes(Moi))); Deballe(Dossier);
#if ESSAI
    var ici=AppDomain.CurrentDomain.BaseDirectory; if(Directory.Exists(Path.Combine(ici,"site"))) foreach(var f in Directory.GetFiles(Path.Combine(ici,"site"),"*",SearchOption.AllDirectories)){ var v=Path.Combine(Dossier,f.Substring(ici.Length)); Directory.CreateDirectory(Path.GetDirectoryName(v)); File.Copy(f,v,true); }
    var o=new Dictionary<string,object>(Ici.Essai); o.Remove("installe"); File.WriteAllText(Path.Combine(Dossier,"essai.json"),Json.Ecrit(o),new UTF8Encoding(false));
#endif
   
    Raccourci.Cree(Menu,Exe,"Trouve des mates et ouvre tes jeux",Programme.AUMID); if(premiere||(!maj&&File.Exists(Bureau))) Raccourci.Cree(Bureau,Exe,"Trouve des mates et ouvre tes jeux",Programme.AUMID); if(Sec){ Journal.Note("installé, sans toucher à Windows"); return; } Numero();
    long poids=new DirectoryInfo(Dossier).GetFiles("*",SearchOption.AllDirectories).Sum(x=>x.Length)/1024; using(var k=Registry.CurrentUser.CreateSubKey(FICHE)){ k.SetValue("DisplayName",TITRE); k.SetValue("DisplayVersion",Programme.VERSION); k.SetValue("Publisher","Coopô"); k.SetValue("DisplayIcon",Exe); k.SetValue("InstallLocation",Dossier); k.SetValue("UninstallString","\""+Exe+"\" --desinstaller"); k.SetValue("URLInfoAbout",Programme.SITE); k.SetValue("NoModify",1,RegistryValueKind.DWord); k.SetValue("NoRepair",1,RegistryValueKind.DWord); k.SetValue("EstimatedSize",(int)poids,RegistryValueKind.DWord); }
    Journal.Note((premiere?"installé ":"remplacé ")+Programme.VERSION); }
  // Le nom et l'icône de Coopô sur ses notifications
  public static void Numero(){ try{ var im=Path.Combine(Ici.Donnees,"logo.png"); if(!File.Exists(im)) using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream("logo.png")) using(var o=File.Create(im)) s.CopyTo(o); using(var k=Registry.CurrentUser.CreateSubKey(@"Software\Classes\AppUserModelId\"+Programme.AUMID)){ k.SetValue("DisplayName","Coopô"); k.SetValue("IconUri",im); k.SetValue("IconBackgroundColor","FF0B0B0D"); } }catch(Exception e){ Journal.Erreur("nom des notifications",e); } }

  // Enlève Coopô du PC : le programme, ses raccourcis et ce qu'il gardait ici. Le compte, les mates et les achats restent en ligne.
  public static void Enleve(){ Directory.SetCurrentDirectory(Path.GetTempPath()); foreach(var f in new[]{Menu,Bureau}) try{ File.Delete(f); }catch{} if(!Sec){ Demarrage.Met(false); Registry.CurrentUser.DeleteSubKeyTree(FICHE,false); Registry.CurrentUser.DeleteSubKeyTree(@"Software\Classes\AppUserModelId\"+Programme.AUMID,false); }
    // un programme ouvert ne peut pas s'effacer lui-même : il se range dans les fichiers temporaires, que Windows vide
    if(Faite) try{ File.Move(Moi,Path.Combine(Path.GetTempPath(),"Coopo-"+DateTime.Now.Ticks+".vieux")); }catch{} Vide(Dossier); Vide(Ici.Donnees); }
  static void Vide(string d){ if(Path.GetFileName(d.TrimEnd('\\','/'))!=NOM) return; for(int i=0;i<12&&Directory.Exists(d);i++){ try{ Directory.Delete(d,true); }catch{ Thread.Sleep(400); } } }
}

/* ---- Les mises à jour de l'appli elle-même (le site, lui, est toujours le dernier) ---- */
static class Maj { public static string Version=""; static string fichier="", empreinte=""; public static event Action<string> Prete; const string DEPOT="https://github.com/tidianeirl-source/overmate/releases/download/";
  static int[] N(string v){ var m=Regex.Match(v??"",@"^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$"); return m.Success?new[]{ int.Parse(m.Groups[1].Value),int.Parse(m.Groups[2].Value),int.Parse(m.Groups[3].Value) }:null; }
  public static bool Neuve(string v,string ici){ var a=N(v); var b=N(ici); if(a==null||b==null) return false; for(int i=0;i<3;i++) if(a[i]!=b[i]) return a[i]>b[i]; return false; }
  static byte[] Prends(string u,int max){
#if ESSAI
    if(Dossier!="") return File.ReadAllBytes(Path.Combine(Dossier,u.StartsWith(DEPOT,StringComparison.Ordinal)?"Coopo.exe":"version.json"));
#endif
    var q=(HttpWebRequest)WebRequest.Create(u); q.UserAgent="CoopoPC"; q.Timeout=20000; q.ReadWriteTimeout=30000; q.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore); using(var r=(HttpWebResponse)q.GetResponse()) using(var s=r.GetResponseStream()){ if(r.ResponseUri.Scheme!="https") throw new IOException("adresse sans https"); var m=new MemoryStream(); var b=new byte[65536]; int n; while((n=s.Read(b,0,b.Length))>0){ m.Write(b,0,n); if(m.Length>max) throw new IOException("fichier trop gros"); } return m.ToArray(); } }
  static string Empreinte(byte[] o){ using(var h=SHA256.Create()) return BitConverter.ToString(h.ComputeHash(o)).Replace("-","").ToLowerInvariant(); }
#if ESSAI
  static string Dossier { get { return Ici.Essai.Texte("maj"); } }   // mes vérifications : la nouvelle version est dans un dossier, rien n'est demandé sur Internet
  static bool Muet { get { return Dossier==""; } } const int ATTENTE=1500;
#else
  const bool Muet=false; const int ATTENTE=20000;
#endif
  public static void Surveille(){ if(Muet) return; Task.Run(async()=>{ await Task.Delay(ATTENTE); while(true){ try{ Regarde(); }catch(Exception e){ Journal.Erreur("mise à jour",e); } await Task.Delay(TimeSpan.FromHours(6)); } }); }
  static void Regarde(){ if(Version!="") return; var o=Json.Lit(Encoding.UTF8.GetString(Prends(Programme.SITE+"pc/version.json?"+Ici.Maintenant/60000,20000))); string v=o.Texte("version"), u=o.Texte("fichier"), e=o.Texte("empreinte").ToLowerInvariant(); if(!Neuve(v,Programme.VERSION)||!u.StartsWith(DEPOT,StringComparison.Ordinal)||!Regex.IsMatch(e,"^[0-9a-f]{64}$")) return;
    var x=Prends(u,60*1024*1024); if(Empreinte(x)!=e) throw new IOException("le fichier reçu n'est pas le bon"); var d=Ici.Cree(Path.Combine(Ici.Donnees,"maj")); foreach(var f in Directory.GetFiles(d)) try{ File.Delete(f); }catch{} var c=Path.Combine(d,"Coopo-"+v+".exe"); File.WriteAllBytes(c,x);
#if ESSAI
    var y=new Dictionary<string,object>(Ici.Essai); y["installe"]=true; y.Remove("maj"); File.WriteAllText(Path.Combine(d,"essai.json"),Json.Ecrit(y),new UTF8Encoding(false));
#endif
    fichier=c; empreinte=e; Version=v; Journal.Note("mise à jour prête : "+v); var a=Prete; if(a!=null) a(v); }
  public static bool Installe(){ try{ if(Version==""||!File.Exists(fichier)||Empreinte(File.ReadAllBytes(fichier))!=empreinte) return false; using(Process.Start(new ProcessStartInfo(fichier,"--maj"){ UseShellExecute=false })){} return true; }catch(Exception e){ Journal.Erreur("mise à jour",e); return false; } }
}
}

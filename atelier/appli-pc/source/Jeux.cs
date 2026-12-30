/* Coopô pour Windows — Jeux.cs
   Les jeux du PC : les trouver, les ouvrir, voir lequel tourne.
   Tout est en lecture seule : on lit les listes que Steam, Epic, Riot… tiennent déjà sur le PC. Rien n'est modifié.
   La page de Coopô ne reçoit que le nom d'un jeu et son numéro, jamais un chemin ni la liste des programmes ouverts. */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Xml;
using Microsoft.Win32;

namespace Coopo {

sealed class Jeu {
  public string Id="", Nom="", Magasin="", Dossier="", Lance="", Args="", Icone="";
  public string[] Exes=new string[0];   // les programmes de ce jeu, quand son dossier ne suffit pas à le reconnaître
  public bool Java, Perso;              // Java : Minecraft, dont le programme s'appelle « javaw »
  public long Dernier;                  // dernière partie, si le magasin la note
}

sealed class Jeux {
  readonly Reglages R; readonly object verrou=new object();
  List<Jeu> liste=new List<Jeu>(); Dictionary<string,Jeu> parDossier=new Dictionary<string,Jeu>();
  readonly Dictionary<uint,KeyValuePair<string,string>> connus=new Dictionary<uint,KeyValuePair<string,string>>();   // programme → le jeu reconnu (« » : ce n'est pas un jeu)
  public bool Pret; public string EnCours=""; public long Depuis; int absent;
  public event Action Change, Partie;
  public Jeux(Reglages r){ R=r; }

  /* ---- Trouver ---- */
  public Task Cherche(){ return Task.Run(()=>{ var t=Stopwatch.StartNew(); var L=new List<Jeu>();
      foreach(var source in new Action<List<Jeu>>[]{ Steam, Epic, Riot, Roblox, Boutique, EA, Ubisoft, Gog, Rockstar, Blizzard }) try{ source(L); }catch(Exception e){ Journal.Erreur("jeux, "+source.Method.Name,e); }
      var vus=new HashSet<string>(); L=L.Where(j=>j.Id!=""&&j.Nom!=""&&vus.Add(j.Id)).ToList();
      // le même dossier trouvé deux fois (un jeu EA acheté sur Steam) : le premier magasin le garde
      vus.Clear(); L=L.Where(j=>j.Dossier==""||vus.Add(Range(j.Dossier))).ToList();
      Persos(L);
      lock(verrou){ liste=L; connus.Clear(); parDossier=L.Where(j=>j.Dossier!="").GroupBy(j=>Range(j.Dossier)).ToDictionary(g=>g.Key,g=>g.First()); Pret=true; }
      Journal.Note("jeux : "+L.Count+" trouvés en "+t.ElapsedMilliseconds+" ms"); var c=Change; if(c!=null) c(); }); }
  static string Range(string d){ try{ return Path.GetFullPath(d.Replace('/','\\')).TrimEnd('\\').ToLowerInvariant()+"\\"; }catch{ return ""; } }
  static bool Existe(string d){ try{ return !string.IsNullOrEmpty(d)&&Directory.Exists(d); }catch{ return false; } }
  static string Reg(RegistryKey k,string v){ var o=k==null?null:k.GetValue(v); return o==null?"":Convert.ToString(o).Trim(); }
  // les sous-clés d'une clé de Windows, côté 64 bits puis 32 bits
  static IEnumerable<RegistryKey> Cles(string chemin){ foreach(var vue in new[]{RegistryView.Registry64,RegistryView.Registry32}) using(var b=RegistryKey.OpenBaseKey(RegistryHive.LocalMachine,vue)) using(var k=b.OpenSubKey(chemin)){ if(k==null) continue; foreach(var n in k.GetSubKeyNames()) using(var s=k.OpenSubKey(n)) if(s!=null) yield return s; } }
  static string Bout(string s){ return s.Substring(s.LastIndexOf('\\')+1); }

  // Steam : ce qui s'installe avec Steam sans être un jeu
  static readonly HashSet<string> OUTILS=new HashSet<string>{ "228980","250820","431960","993090","365670","1070560","1391110","1628350","1161040","1826330","961940","1054830","1113280","1245040","1420170","1580130","1887720","2180100","2348590","2805730","1493710","1905180" };
  void Steam(List<Jeu> L){ string s; using(var k=Registry.CurrentUser.OpenSubKey(@"Software\Valve\Steam")) s=Reg(k,"SteamPath").Replace('/','\\'); if(!Existe(s)) return;
    var dirs=new List<string>{ s }; foreach(Match m in Regex.Matches(Ici.Lire(Path.Combine(s,@"steamapps\libraryfolders.vdf")),"\"path\"\\s+\"([^\"]+)\"")) dirs.Add(m.Groups[1].Value.Replace(@"\\",@"\"));
    foreach(var d in dirs.Select(x=>x.TrimEnd('\\')).Distinct(StringComparer.OrdinalIgnoreCase)){ var a=Path.Combine(d,"steamapps"); if(!Existe(a)) continue;
      foreach(var f in Directory.GetFiles(a,"appmanifest_*.acf")){ var v=new Dictionary<string,string>(); foreach(Match m in Regex.Matches(Ici.Lire(f),"\"(\\w+)\"\\s+\"([^\"]*)\"")) if(!v.ContainsKey(m.Groups[1].Value.ToLowerInvariant())) v[m.Groups[1].Value.ToLowerInvariant()]=m.Groups[2].Value;
        string id,nom,dossier,etat,quand; if(!v.TryGetValue("appid",out id)||!Regex.IsMatch(id,@"^\d{1,12}$")||OUTILS.Contains(id)||!v.TryGetValue("name",out nom)||!v.TryGetValue("installdir",out dossier)||!v.TryGetValue("stateflags",out etat)) continue;
        int e; if(!int.TryParse(etat,out e)||(e&4)==0) continue; dossier=Path.Combine(a,"common",dossier); if(!Existe(dossier)) continue;
        long q=0; if(v.TryGetValue("lastplayed",out quand)) long.TryParse(quand,out q);
        string ic=""; using(var b=RegistryKey.OpenBaseKey(RegistryHive.LocalMachine,RegistryView.Registry64)) using(var k=b.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Steam App "+id)) ic=Reg(k,"DisplayIcon").Trim('"');
        L.Add(new Jeu{ Id="steam-"+id, Nom=nom.Replace("\\\"","\""), Magasin="Steam", Dossier=dossier, Lance="steam://rungameid/"+id, Icone=ic, Dernier=q*1000 }); } } }

  void Epic(List<Jeu> L){ var d=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),@"Epic\EpicGamesLauncher\Data\Manifests"); if(!Existe(d)) return;
    foreach(var f in Directory.GetFiles(d,"*.item")){ var o=Json.Lit(Ici.Lire(f)); if(o==null||o.Oui("bIsIncompleteInstall")) continue;
      string app=o.Texte("AppName"), principal=o.Texte("MainGameAppName"), ns=o.Texte("CatalogNamespace"), cat=o.Texte("CatalogItemId"), dossier=o.Texte("InstallLocation",1000), exe=o.Texte("LaunchExecutable",1000);
      if(app==""||(principal!=""&&principal!=app)||!Existe(dossier)||!o.Liste("AppCategories").Any(x=>Convert.ToString(x)=="games")) continue;
      string cle=ns!=""&&cat!=""?Uri.EscapeDataString(ns+":"+cat+":"+app):Uri.EscapeDataString(app);
      L.Add(new Jeu{ Id="epic-"+Net(app), Nom=o.Texte("DisplayName"), Magasin="Epic Games", Dossier=dossier, Lance="com.epicgames.launcher://apps/"+cle+"?action=launch&silent=true", Icone=exe==""?"":Path.Combine(dossier,exe) }); } }

  void Riot(List<Jeu> L){ var d=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),"Riot Games"); var o=Json.Lit(Ici.Lire(Path.Combine(d,"RiotClientInstalls.json"))); if(o==null) return;
    var rc=o.Texte("rc_default",1000); if(rc=="") rc=o.Texte("rc_live",1000); rc=rc.Replace('/','\\'); if(!File.Exists(rc)) return;
    foreach(var p in new[]{ new[]{"valorant","Valorant","VALORANT.exe"}, new[]{"league_of_legends","League of Legends","LeagueClient.exe"}, new[]{"bacon","Legends of Runeterra","LoR.exe"}, new[]{"lion","2XKO","Lion.exe"} }){
      var m=Regex.Match(Ici.Lire(Path.Combine(d,"Metadata",p[0]+".live",p[0]+".live.product_settings.yaml")),"product_install_full_path:\\s*\"([^\"]+)\""); if(!m.Success) continue; var dossier=m.Groups[1].Value.Replace('/','\\'); if(!Existe(dossier)) continue;
      var exe=Path.Combine(dossier,p[2]); if(!File.Exists(exe)&&Directory.GetFiles(dossier,"*.exe").Length==0) continue;   // désinstallé : Riot laisse parfois sa fiche derrière lui
      L.Add(new Jeu{ Id="riot-"+p[0].Replace('_','-'), Nom=p[1], Magasin="Riot Games", Dossier=dossier, Lance=rc, Args="--launch-product="+p[0]+" --launch-patchline=live", Icone=exe }); } }

  void Roblox(List<Jeu> L){ string exe; using(var k=Registry.CurrentUser.OpenSubKey(@"Software\ROBLOX Corporation\Environments\roblox-player")) exe=Reg(k,"clientExe"); if(exe==""||!File.Exists(exe)) return;
    // Roblox change de dossier à chaque mise à jour : on le reconnaît au nom de son programme, et on relit sa place au moment de l'ouvrir
    L.Add(new Jeu{ Id="roblox", Nom="Roblox", Magasin="Roblox", Lance=exe, Exes=new[]{"robloxplayerbeta.exe"}, Icone=exe }); }

  [DllImport("shlwapi",CharSet=CharSet.Unicode)] static extern int SHLoadIndirectString(string s,StringBuilder b,int n,IntPtr r);
  static string Traduit(string s){ if(!s.StartsWith("@")) return s; var b=new StringBuilder(512); return SHLoadIndirectString(s,b,512,IntPtr.Zero)==0?b.ToString():""; }
  // Les jeux du Microsoft Store et du Game Pass : ceux qui ont une fiche « MicrosoftGame.config », et les anciens qu'on connaît
  void Boutique(List<Jeu> L){ using(var k=Registry.CurrentUser.OpenSubKey(@"Software\Classes\Local Settings\Software\Microsoft\Windows\CurrentVersion\AppModel\Repository\Packages")){ if(k==null) return;
      foreach(var n in k.GetSubKeyNames()) try{ var q=n.Split('_'); if(q.Length!=5||q[3]!="") continue; string famille=q[0]+"_"+q[4], dossier, titre; using(var s=k.OpenSubKey(n)){ dossier=Reg(s,"PackageRootFolder"); titre=Traduit(Reg(s,"DisplayName")); }
          bool bedrock=q[0]=="Microsoft.MinecraftUWP", rbx=q[0].StartsWith("ROBLOXCORPORATION.ROBLOX",StringComparison.OrdinalIgnoreCase), lanceur=q[0]=="Microsoft.4297127D64EC6"; if(dossier=="") continue;
          var cfg=Ici.Lire(Path.Combine(dossier,"MicrosoftGame.config")); if(cfg==""&&!bedrock&&!rbx) continue;
          var man=Ici.Lire(Path.Combine(dossier,"AppxManifest.xml")); var app=Regex.Match(man,"<Application\\s[^>]*?\\bId=\"([^\"]+)\""); if(!app.Success) continue;
          if(titre=="") titre=Regex.Match(cfg,"DefaultDisplayName=\"([^\"]+)\"").Groups[1].Value; if(titre==""||titre.StartsWith("ms-resource")) titre=q[0].Split('.').Last();
          var exes=Regex.Matches(cfg,"<Executable\\s[^>]*?\\bName=\"([^\"]+)\"").Cast<Match>().Select(m=>Path.GetFileName(m.Groups[1].Value).ToLowerInvariant()).ToList(); if(bedrock) exes.Add("minecraft.windows.exe"); if(rbx) exes.Add("windows10universal.exe");
          var logo=Regex.Match(man,"Square150x150Logo=\"([^\"]+)\"").Groups[1].Value;
          L.Add(new Jeu{ Id="xbox-"+Net(q[0]), Nom=lanceur?"Minecraft":bedrock?"Minecraft (Bedrock)":rbx?"Roblox":titre, Magasin="Microsoft Store", Dossier=dossier, Java=lanceur, Exes=lanceur?new string[0]:exes.ToArray(), Lance="shell:AppsFolder\\"+famille+"!"+app.Groups[1].Value, Icone=logo==""?"":Path.Combine(dossier,logo) });
        }catch(Exception e){ Journal.Erreur("jeux, paquet",e); } }
    // Minecraft Java installé sans le Store
    if(!L.Any(j=>j.Java)) foreach(var p in new[]{Environment.SpecialFolder.ProgramFilesX86,Environment.SpecialFolder.ProgramFiles}){ var exe=Path.Combine(Environment.GetFolderPath(p),@"Minecraft Launcher\MinecraftLauncher.exe"); if(File.Exists(exe)){ L.Add(new Jeu{ Id="minecraft", Nom="Minecraft", Magasin="Minecraft", Java=true, Lance=exe, Icone=exe }); break; } } }

  void EA(List<Jeu> L){ foreach(var racine in new[]{@"SOFTWARE\EA Games",@"SOFTWARE\EA Sports",@"SOFTWARE\Electronic Arts\EA Games"}) foreach(var k in Cles(racine)){ var d=Reg(k,"Install Dir"); if(!Existe(d)) continue;
      string nom=Reg(k,"DisplayName"), exe=""; if(nom=="") nom=Bout(k.Name); var x=Ici.Lire(Path.Combine(d,@"__Installer\installerdata.xml"));
      foreach(Match m in Regex.Matches(x,"<launcher[^>]*>.*?</launcher>",RegexOptions.Singleline)){ if(Regex.IsMatch(m.Value,@"<trial>\s*(1|true)\s*</trial>",RegexOptions.IgnoreCase)) continue; var f=Regex.Match(m.Value,@"<filePath>[^\]<]*\]([^<]+)</filePath>"); if(f.Success&&File.Exists(Path.Combine(d,f.Groups[1].Value))){ exe=Path.Combine(d,f.Groups[1].Value); break; } }
      if(exe=="") exe=Principal(d); if(exe=="") continue; L.Add(new Jeu{ Id="ea-"+Net(Bout(k.Name)), Nom=nom, Magasin="EA", Dossier=d, Lance=exe, Icone=exe }); } }

  void Ubisoft(List<Jeu> L){ foreach(var k in Cles(@"SOFTWARE\Ubisoft\Launcher\Installs")){ string d=Reg(k,"InstallDir").Replace('/','\\'), id=Bout(k.Name), nom="", ic=""; if(!Regex.IsMatch(id,@"^\d+$")||!Existe(d)) continue;
      foreach(var u in Cles(@"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall")) if(Bout(u.Name)=="Uplay Install "+id){ nom=Reg(u,"DisplayName"); ic=Reg(u,"DisplayIcon").Trim('"'); break; }
      if(nom=="") nom=new DirectoryInfo(d.TrimEnd('\\')).Name; L.Add(new Jeu{ Id="ubi-"+id, Nom=nom, Magasin="Ubisoft", Dossier=d, Lance="uplay://launch/"+id+"/0", Icone=ic }); } }

  void Gog(List<Jeu> L){ foreach(var k in Cles(@"SOFTWARE\GOG.com\Games")){ string d=Reg(k,"path"), exe=Reg(k,"exe"), id=Bout(k.Name); if(Reg(k,"dependsOn")!=""||!Existe(d)||!File.Exists(exe)) continue; L.Add(new Jeu{ Id="gog-"+Net(id), Nom=Reg(k,"gameName"), Magasin="GOG", Dossier=d, Lance=exe, Icone=exe }); } }

  void Rockstar(List<Jeu> L){ foreach(var k in Cles(@"SOFTWARE\Rockstar Games")){ string d=Reg(k,"InstallFolder").Trim('"'), nom=Bout(k.Name); if(!Existe(d)||Regex.IsMatch(nom,"launcher|social club",RegexOptions.IgnoreCase)) continue; var exe=new[]{"PlayGTAV.exe","PlayRDR2.exe"}.Select(x=>Path.Combine(d,x)).FirstOrDefault(File.Exists)??Principal(d); if(exe=="") continue; L.Add(new Jeu{ Id="rockstar-"+Net(nom), Nom=nom, Magasin="Rockstar Games", Dossier=d, Lance=exe, Icone=exe }); } }

  void Blizzard(List<Jeu> L){ foreach(var k in Cles(@"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall")){ var u=Reg(k,"UninstallString"); if(!Regex.IsMatch(u,@"Battle\.net.*--uid=",RegexOptions.IgnoreCase)) continue; string d=Reg(k,"InstallLocation"), nom=Reg(k,"DisplayName"), ic=Reg(k,"DisplayIcon").Trim('"').Split(',')[0]; if(!Existe(d)||nom==""||nom=="Battle.net") continue;
      var exe=Directory.GetFiles(d,"* Launcher.exe").FirstOrDefault()??(File.Exists(ic)?ic:Principal(d)); if(exe=="") continue; L.Add(new Jeu{ Id="blizzard-"+Net(nom), Nom=nom, Magasin="Battle.net", Dossier=d, Lance=exe, Icone=File.Exists(ic)?ic:exe }); } }

  // Ceux que le joueur a ajoutés lui-même, avec la fenêtre « Ouvrir » de Windows
  void Persos(List<Jeu> L){ foreach(var x in R.Liste("persos")){ var o=x as Dictionary<string,object>; string f=o.Texte("chemin",1000), id=o.Texte("id"); if(id==""||f==""||!File.Exists(f)) continue; var vrai=Cible(f);
      L.Add(new Jeu{ Id=id, Nom=o.Texte("nom",60), Magasin="Ajouté par toi", Perso=true, Lance=f, Icone=vrai, Exes=vrai.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)?new[]{Path.GetFileName(vrai).ToLowerInvariant()}:new string[0] }); } }
  static string Cible(string f){ if(!f.EndsWith(".lnk",StringComparison.OrdinalIgnoreCase)) return f; try{ var c=Raccourci.Cible(f); return c==""?f:c; }catch{ return f; } }
  // Le plus gros programme d'un dossier, sans les installeurs ni les outils : presque toujours le jeu
  static string Principal(string d){ try{ var L=new List<FileInfo>(); Action<string,int> va=null; va=(x,n)=>{ L.AddRange(new DirectoryInfo(x).GetFiles("*.exe")); if(n>0) foreach(var s in Directory.GetDirectories(x).Take(40)) try{ va(s,n-1); }catch{} }; va(d,3); var m=L.Where(f=>!AILLEURS.IsMatch(f.Name)).OrderByDescending(f=>f.Length).FirstOrDefault(); return m==null?"":m.FullName; }catch{ return ""; } }
  static string Net(string s){ return Regex.Replace(s.ToLowerInvariant(),"[^a-z0-9]+","-").Trim('-'); }

  /* ---- La liste, pour la page ---- */
  public List<object> Pour(){ var caches=new HashSet<string>(R.Liste("caches").Select(Convert.ToString)); var parties=R.Objet("parties"); lock(verrou) return liste.Where(j=>!caches.Contains(j.Id)).Select(j=>(object)new Dictionary<string,object>{ {"id",j.Id},{"nom",j.Nom},{"magasin",j.Magasin},{"perso",j.Perso},{"dernier",Math.Max(j.Dernier,parties.Nombre(j.Id))} }).ToList(); }
  public int Caches { get { var c=new HashSet<string>(R.Liste("caches").Select(Convert.ToString)); lock(verrou) return liste.Count(j=>c.Contains(j.Id)); } }
  public Jeu Trouve(string id){ lock(verrou) return liste.FirstOrDefault(j=>j.Id==id); }
  public Jeu Ajoute(string fichier){ var ext=Path.GetExtension(fichier).ToLowerInvariant(); if(!File.Exists(fichier)||(ext!=".exe"&&ext!=".lnk"&&ext!=".url")) return null; lock(verrou){ var deja=liste.FirstOrDefault(j=>j.Perso&&string.Equals(j.Lance,fichier,StringComparison.OrdinalIgnoreCase)); if(deja!=null) return deja; }
    var P=R.Liste("persos"); if(P.Count>=60) return null; var vrai=Cible(fichier); string nom=Path.GetFileNameWithoutExtension(fichier); if(ext==".exe") try{ var i=FileVersionInfo.GetVersionInfo(fichier); var t=(i.ProductName??"").Trim(); if(t.Length>1&&t.Length<=60) nom=t; }catch{}
    var id="perso-"+Guid.NewGuid().ToString("N").Substring(0,10); P.Add(new Dictionary<string,object>{ {"id",id},{"nom",nom.Length>60?nom.Substring(0,60):nom},{"chemin",fichier} }); R.Met("persos",P);
    var j2=new Jeu{ Id=id, Nom=nom, Magasin="Ajouté par toi", Perso=true, Lance=fichier, Icone=vrai, Exes=vrai.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)?new[]{Path.GetFileName(vrai).ToLowerInvariant()}:new string[0] }; lock(verrou){ liste=new List<Jeu>(liste){ j2 }; connus.Clear(); } return j2; }
  // Un jeu ajouté à la main s'oublie ; un jeu trouvé tout seul est seulement caché. Le jeu lui-même n'est jamais touché.
  public void Retire(string id){ var j=Trouve(id); if(j==null) return; if(j.Perso){ R.Met("persos",R.Liste("persos").Where(x=>(x as Dictionary<string,object>).Texte("id")!=id).ToList()); lock(verrou) liste=liste.Where(x=>x.Id!=id).ToList(); } else { var c=R.Liste("caches"); c.Add(id); R.Met("caches",c); } }
  public void Remontre(){ R.Met("caches",null); }

  /* ---- Ouvrir ---- */
  public string Ouvre(string id){ var j=Trouve(id); if(j==null) return "Ce jeu n'est plus dans ta liste.";
    try{ var lance=j.Lance; if(id=="roblox") using(var k=Registry.CurrentUser.OpenSubKey(@"Software\ROBLOX Corporation\Environments\roblox-player")){ var e=Reg(k,"clientExe"); if(File.Exists(e)) lance=e; }
      var fichier=lance.Length>2&&lance[1]==':'; if(fichier&&!File.Exists(lance)) return "Ce jeu n'est plus à sa place. Il a peut-être été désinstallé.";
      var p=new ProcessStartInfo(lance,j.Args){ UseShellExecute=true }; if(fichier) p.WorkingDirectory=Path.GetDirectoryName(lance); if(lance.StartsWith("shell:")) p=new ProcessStartInfo("explorer.exe",lance){ UseShellExecute=true };
      using(Process.Start(p)){} Journal.Note("jeu ouvert : "+j.Id); return ""; }
    catch(System.ComponentModel.Win32Exception e){ if(e.NativeErrorCode==1223) return "Ouverture annulée."; Journal.Erreur("ouverture d'un jeu",e); return "Windows n'a pas pu ouvrir ce jeu."; }
    catch(Exception e){ Journal.Erreur("ouverture d'un jeu",e); return "Ce jeu n'a pas pu s'ouvrir."; } }

  /* ---- Voir lequel tourne ---- */
  static readonly Regex AILLEURS=new Regex(@"launch|crash|unins|setup|install|redist|anticheat|anti-cheat|easyanti|beservice|battleye|vc_|webhelper|cefprocess|subprocess|updat|report|bootstrap|service|dxsetup|dotnet|prereq|touchup|cleanup|activation|benchmark|editor|server",RegexOptions.IgnoreCase);
  string Reconnait(string nom,uint pid){ var bas=nom.ToLowerInvariant(); lock(verrou){ foreach(var j in liste) if(j.Exes.Length>0&&j.Exes.Contains(bas)) return j.Id; }
    bool java=bas=="javaw.exe"||bas=="java.exe"; if(!java&&AILLEURS.IsMatch(bas)) return ""; var c=W.Chemin(pid).ToLowerInvariant(); if(c=="") return "";
    lock(verrou){ if(java){ var m=liste.FirstOrDefault(j=>j.Java); return m!=null&&c.Contains("minecraft")||m!=null&&c.Contains("4297127d64ec6")?m.Id:""; }
      for(int i=c.LastIndexOf('\\');i>2;i=c.LastIndexOf('\\',i-1)){ Jeu j; if(parDossier.TryGetValue(c.Substring(0,i+1),out j)&&!j.Java) return j.Id; } } return ""; }
  // À appeler toutes les 10 secondes : la page n'est prévenue que quand ça change
  public void Regarde(){ string trouve=""; uint qui=0; bool change=false; if(!Pret) return; var P=W.Programmes(); var la=new HashSet<uint>(); HashSet<uint> ouvertes=null;
    lock(verrou){ if(liste.Count==0) return;
      foreach(var p in P){ la.Add(p.Value); KeyValuePair<string,string> v; string id; if(connus.TryGetValue(p.Value,out v)&&v.Key==p.Key) id=v.Value; else { id=Reconnait(p.Key,p.Value); connus[p.Value]=new KeyValuePair<string,string>(p.Key,id); } if(id=="") continue;
        if(ouvertes==null) ouvertes=W.Fenetres(); if(!ouvertes.Contains(p.Value)){ endormis.Add(p.Value); continue; }   // ouvert, mais sans fenêtre : on n'y joue pas
        if(trouve==""||id==EnCours){ trouve=id; qui=p.Value; } }
      foreach(var x in connus.Keys.Where(x=>!la.Contains(x)).ToList()) connus.Remove(x); endormis.IntersectWith(la);
      if(trouve==EnCours){ absent=0; if(trouve!=""&&Ici.Maintenant-note>120000) Note(trouve); }
      else if(trouve==""&&++absent<2) return;   // un jeu qui se relance (écran de chargement, mise à jour) n'est pas une partie finie
      else { absent=0; if(EnCours!="") Note(EnCours); EnCours=trouve; Depuis=trouve==""?0:endormis.Remove(qui)?Ici.Maintenant:Debut(qui); if(trouve!="") Note(trouve); change=true; } }
    var a=Partie; if(change&&a!=null) a(); }
  readonly HashSet<uint> endormis=new HashSet<uint>();   // vus sans fenêtre : la partie commence quand elle s'ouvre, pas quand le programme a démarré
  static long Debut(uint pid){ long n=Ici.Maintenant; try{ using(var p=Process.GetProcessById((int)pid)){ var d=(long)(p.StartTime.ToUniversalTime()-new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc)).TotalMilliseconds; return d>n||n-d>12*3600000L?n:d; } }catch{ return n; } }
  long note; void Note(string id){ note=Ici.Maintenant; var o=R.Objet("parties"); o[id]=note; R.Met("parties",o); }   // l'heure de la dernière partie, gardée sur ce PC

  /* ---- L'icône d'un jeu que Coopô ne connaît pas ---- */
  [ComImport,Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IFabriqueImage { [PreserveSig] int GetImage(Size t,int f,out IntPtr h); }
  [DllImport("shell32",CharSet=CharSet.Unicode,PreserveSig=false)] static extern void SHCreateItemFromParsingName(string p,IntPtr b,[In] ref Guid i,[MarshalAs(UnmanagedType.Interface)] out IFabriqueImage o);
  public string Icone(string id){ var j=Trouve(id); if(j==null) return ""; try{ var f=j.Icone; if(f==""||!File.Exists(f)) f=j.Dossier!=""?Principal(j.Dossier):""; if(f=="") f=j.Lance; if(!File.Exists(f)) return "";
      using(var b=f.EndsWith(".png",StringComparison.OrdinalIgnoreCase)?new Bitmap(f):Vignette(f)){ if(b==null) return ""; int n=Math.Min(160,Math.Max(b.Width,b.Height)); using(var r=new Bitmap(n,n,PixelFormat.Format32bppArgb)){ using(var g=Graphics.FromImage(r)){ g.InterpolationMode=InterpolationMode.HighQualityBicubic; g.PixelOffsetMode=PixelOffsetMode.HighQuality; float e=Math.Min(n/(float)b.Width,n/(float)b.Height); g.DrawImage(b,(n-b.Width*e)/2,(n-b.Height*e)/2,b.Width*e,b.Height*e); }
          using(var m=new MemoryStream()){ r.Save(m,ImageFormat.Png); return m.Length>300000?"":"data:image/png;base64,"+Convert.ToBase64String(m.ToArray()); } } } }catch(Exception e){ Journal.Erreur("icône",e); return ""; } }
  static Bitmap Vignette(string f){ var g=new Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"); IFabriqueImage o; SHCreateItemFromParsingName(f,IntPtr.Zero,ref g,out o); IntPtr h; if(o.GetImage(new Size(256,256),0x4|0x1,out h)!=0||h==IntPtr.Zero) return null;
    try{ using(var b=Image.FromHbitmap(h)){ if(Image.GetPixelFormatSize(b.PixelFormat)<32) return new Bitmap(b); var d=b.LockBits(new Rectangle(0,0,b.Width,b.Height),ImageLockMode.ReadOnly,b.PixelFormat); try{ using(var a=new Bitmap(d.Width,d.Height,d.Stride,PixelFormat.Format32bppPArgb,d.Scan0)) return Coupe(a); } finally{ b.UnlockBits(d); } } } finally{ W.DeleteObject(h); } }
  // Une vieille icône de 48 points arrive au milieu d'un grand carré vide : on enlève le vide
  static Bitmap Coupe(Bitmap a){ int g=a.Width,h=a.Height,d=0,b=0; for(int y=0;y<a.Height;y+=2) for(int x=0;x<a.Width;x+=2) if(a.GetPixel(x,y).A>12){ if(x<g) g=x; if(x>d) d=x; if(y<h) h=y; if(y>b) b=y; } if(d<=g||b<=h) return new Bitmap(a); int n=Math.Max(d-g,b-h)+3, cx=(g+d)/2, cy=(h+b)/2; if(n>a.Width*.8) return new Bitmap(a);
    var r=new Bitmap(n,n,PixelFormat.Format32bppArgb); using(var q=Graphics.FromImage(r)) q.DrawImage(a,new Rectangle(0,0,n,n),new Rectangle(cx-n/2,cy-n/2,n,n),GraphicsUnit.Pixel); return r; }
}
}
